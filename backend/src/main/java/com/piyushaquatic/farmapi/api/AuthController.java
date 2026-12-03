package com.piyushaquatic.farmapi.api;

import com.piyushaquatic.farmapi.api.TeamDtos.AuthenticatedUserDto;
import com.piyushaquatic.farmapi.api.TeamDtos.LoginRequest;
import com.piyushaquatic.farmapi.repository.FarmAccountRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
  private final AuthenticationManager authenticationManager;
  private final SecurityContextRepository securityContextRepository;
  private final CookieCsrfTokenRepository csrfTokenRepository;
  private final FarmAccountRepository accounts;

  public AuthController(
      AuthenticationManager authenticationManager,
      SecurityContextRepository securityContextRepository,
      CookieCsrfTokenRepository csrfTokenRepository,
      FarmAccountRepository accounts
  ) {
    this.authenticationManager = authenticationManager;
    this.securityContextRepository = securityContextRepository;
    this.csrfTokenRepository = csrfTokenRepository;
    this.accounts = accounts;
  }

  @GetMapping("/csrf")
  public Map<String, String> csrf(CsrfToken csrfToken) {
    return Map.of("token", csrfToken.getToken(), "headerName", csrfToken.getHeaderName());
  }

  @PostMapping("/login")
  public AuthenticatedUserDto login(
      @Valid @RequestBody LoginRequest request,
      HttpServletRequest servletRequest,
      HttpServletResponse response
  ) {
    Authentication authentication = authenticationManager.authenticate(
        UsernamePasswordAuthenticationToken.unauthenticated(
            request.username().trim().toLowerCase(java.util.Locale.ROOT),
            request.password()
        )
    );
    servletRequest.getSession(true);
    servletRequest.changeSessionId();
    SecurityContext context = SecurityContextHolder.createEmptyContext();
    context.setAuthentication(authentication);
    SecurityContextHolder.setContext(context);
    securityContextRepository.saveContext(context, servletRequest, response);
    return toDto(accounts.findAccountByUsername(authentication.getName())
        .orElseThrow(() -> new IllegalStateException("Authenticated account could not be loaded.")));
  }

  @GetMapping("/me")
  public AuthenticatedUserDto me(@AuthenticationPrincipal UserDetails principal) {
    return accounts.findAccountByUsername(principal.getUsername())
        .map(AuthController::toDto)
        .orElseThrow(() -> new IllegalStateException("Authenticated account could not be loaded."));
  }

  @PostMapping("/logout")
  public ResponseEntity<Void> logout(HttpServletRequest request, HttpServletResponse response) {
    HttpSession session = request.getSession(false);
    if (session != null) session.invalidate();
    SecurityContextHolder.clearContext();
    csrfTokenRepository.saveToken(null, request, response);
    return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
  }

  private static AuthenticatedUserDto toDto(FarmAccountRepository.FarmAccount account) {
    return new AuthenticatedUserDto(
        account.id(), account.username(), account.name(), account.role()
    );
  }
}
