package com.piyushaquatic.farmapi.api;

import com.piyushaquatic.farmapi.api.CustomerDtos.CustomerAccountDto;
import com.piyushaquatic.farmapi.api.CustomerDtos.CustomerLoginRequest;
import com.piyushaquatic.farmapi.api.CustomerDtos.CustomerProfileUpdateRequest;
import com.piyushaquatic.farmapi.api.CustomerDtos.SignupRequest;
import com.piyushaquatic.farmapi.repository.CustomerRepository.CustomerAccount;
import com.piyushaquatic.farmapi.service.CustomerService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/customer-auth")
public class CustomerAuthController {
  private final CustomerService customers;
  private final PasswordEncoder passwordEncoder;
  private final SecurityContextRepository securityContextRepository;
  private final CookieCsrfTokenRepository csrfTokenRepository;

  public CustomerAuthController(
      CustomerService customers,
      PasswordEncoder passwordEncoder,
      SecurityContextRepository securityContextRepository,
      CookieCsrfTokenRepository csrfTokenRepository
  ) {
    this.customers = customers;
    this.passwordEncoder = passwordEncoder;
    this.securityContextRepository = securityContextRepository;
    this.csrfTokenRepository = csrfTokenRepository;
  }

  @GetMapping("/csrf")
  public Map<String, String> csrf(CsrfToken csrfToken) {
    return Map.of("token", csrfToken.getToken(), "headerName", csrfToken.getHeaderName());
  }

  @PostMapping("/signup")
  public ResponseEntity<CustomerAccountDto> signup(
      @Valid @RequestBody SignupRequest request,
      HttpServletRequest servletRequest,
      HttpServletResponse response
  ) {
    CustomerAccountDto account = customers.register(request);
    authenticate(account.email(), request.password(), servletRequest, response);
    return ResponseEntity.status(HttpStatus.CREATED).body(account);
  }

  @PostMapping("/login")
  public CustomerAccountDto login(
      @Valid @RequestBody CustomerLoginRequest request,
      HttpServletRequest servletRequest,
      HttpServletResponse response
  ) {
    CustomerAccount account;
    try {
      account = customers.findCustomer(request.email());
    } catch (com.piyushaquatic.farmapi.service.NotFoundException exception) {
      throw new BadCredentialsException("Invalid email or password.");
    }
    if (!account.active()) {
      throw new CustomerService.InactiveCustomerException();
    }
    if (!passwordEncoder.matches(request.password(), account.passwordHash())) {
      throw new BadCredentialsException("Invalid email or password.");
    }
    authenticate(account.email(), request.password(), servletRequest, response);
    return account.toDto();
  }

  @GetMapping("/me")
  public CustomerAccountDto me(@AuthenticationPrincipal UserDetails principal) {
    return customers.requireActiveCustomer(principal.getUsername()).toDto();
  }

  @PutMapping("/profile")
  public CustomerAccountDto updateProfile(
      @Valid @RequestBody CustomerProfileUpdateRequest request,
      @AuthenticationPrincipal UserDetails principal
  ) {
    return customers.updateProfile(principal.getUsername(), request);
  }

  @GetMapping("/profile")
  public CustomerAccountDto profile(@AuthenticationPrincipal UserDetails principal) {
    return customers.requireActiveCustomer(principal.getUsername()).toDto();
  }

  @PostMapping("/logout")
  public ResponseEntity<Void> logout(HttpServletRequest request, HttpServletResponse response) {
    HttpSession session = request.getSession(false);
    if (session != null) session.invalidate();
    SecurityContextHolder.clearContext();
    csrfTokenRepository.saveToken(null, request, response);
    return ResponseEntity.noContent().build();
  }

  private void authenticate(
      String email,
      String password,
      HttpServletRequest request,
      HttpServletResponse response
  ) {
    UserDetails principal = User.withUsername(email)
        .password("")
        .roles("CUSTOMER")
        .build();
    Authentication authentication = UsernamePasswordAuthenticationToken.authenticated(
        principal, null, principal.getAuthorities());
    request.getSession(true);
    request.changeSessionId();
    SecurityContext context = SecurityContextHolder.createEmptyContext();
    context.setAuthentication(authentication);
    SecurityContextHolder.setContext(context);
    securityContextRepository.saveContext(context, request, response);
  }
}
