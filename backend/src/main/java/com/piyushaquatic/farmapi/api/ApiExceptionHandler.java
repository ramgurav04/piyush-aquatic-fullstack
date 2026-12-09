package com.piyushaquatic.farmapi.api;

import com.piyushaquatic.farmapi.service.NotFoundException;
import com.piyushaquatic.farmapi.service.ConflictException;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.authentication.DisabledException;
import com.piyushaquatic.farmapi.service.CustomerService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ApiExceptionHandler {
  @ExceptionHandler(CustomerService.DuplicateEmailException.class)
  public ResponseEntity<AdminDtos.ApiError> handleDuplicateCustomerEmail() {
    return ResponseEntity.status(HttpStatus.CONFLICT)
        .body(new AdminDtos.ApiError("An account with this email already exists.", null));
  }

  @ExceptionHandler({CustomerService.InactiveCustomerException.class, DisabledException.class})
  public ResponseEntity<AdminDtos.ApiError> handleInactiveCustomer() {
    return ResponseEntity.status(HttpStatus.FORBIDDEN)
        .body(new AdminDtos.ApiError("This customer account is inactive.", null));
  }

  @ExceptionHandler(AuthenticationException.class)
  public ResponseEntity<AdminDtos.ApiError> handleAuthentication(AuthenticationException exception) {
    return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
        .body(new AdminDtos.ApiError("Invalid username or password.", null));
  }

  @ExceptionHandler(MethodArgumentNotValidException.class)
  public ResponseEntity<AdminDtos.ApiError> handleValidation(MethodArgumentNotValidException exception) {
    Map<String, String> fieldErrors = new LinkedHashMap<>();
    for (FieldError fieldError : exception.getBindingResult().getFieldErrors()) {
      fieldErrors.putIfAbsent(fieldError.getField(), fieldError.getDefaultMessage());
    }
    return ResponseEntity.badRequest().body(new AdminDtos.ApiError("Request validation failed.", fieldErrors));
  }

  @ExceptionHandler({IllegalArgumentException.class, HttpMessageNotReadableException.class})
  public ResponseEntity<AdminDtos.ApiError> handleBadRequest(Exception exception) {
    String message = exception instanceof IllegalArgumentException
        ? exception.getMessage()
        : "Request body contains invalid or unsupported data.";
    return ResponseEntity.badRequest().body(new AdminDtos.ApiError(message, null));
  }

  @ExceptionHandler(NotFoundException.class)
  public ResponseEntity<AdminDtos.ApiError> handleNotFound(NotFoundException exception) {
    return ResponseEntity.status(HttpStatus.NOT_FOUND)
        .body(new AdminDtos.ApiError(exception.getMessage(), null));
  }

  @ExceptionHandler(ConflictException.class)
  public ResponseEntity<AdminDtos.ApiError> handleExplicitConflict(ConflictException exception) {
    return ResponseEntity.status(HttpStatus.CONFLICT)
        .body(new AdminDtos.ApiError(exception.getMessage(), null));
  }

  @ExceptionHandler({DuplicateKeyException.class, DataIntegrityViolationException.class})
  public ResponseEntity<AdminDtos.ApiError> handleConflict(Exception exception) {
    return ResponseEntity.status(HttpStatus.CONFLICT)
        .body(new AdminDtos.ApiError("The record conflicts with existing farm data.", null));
  }
}
