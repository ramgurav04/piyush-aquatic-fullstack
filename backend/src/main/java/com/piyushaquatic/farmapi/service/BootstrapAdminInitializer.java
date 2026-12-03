package com.piyushaquatic.farmapi.service;

import com.piyushaquatic.farmapi.repository.FarmAccountRepository;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class BootstrapAdminInitializer implements ApplicationRunner {
  private final FarmAccountRepository accounts;
  private final PasswordEncoder passwordEncoder;
  private final String username;
  private final String password;
  private final String name;

  public BootstrapAdminInitializer(
      FarmAccountRepository accounts,
      PasswordEncoder passwordEncoder,
      @Value("${app.bootstrap-admin.username:}") String username,
      @Value("${app.bootstrap-admin.password:}") String password,
      @Value("${app.bootstrap-admin.name:Farm Administrator}") String name
  ) {
    this.accounts = accounts;
    this.passwordEncoder = passwordEncoder;
    this.username = username.trim().toLowerCase(java.util.Locale.ROOT);
    this.password = password;
    this.name = name.trim();
  }

  @Override
  public void run(ApplicationArguments args) {
    if (username.isEmpty() && password.isEmpty()) return;
    if (username.isEmpty() || password.isBlank()) {
      throw new IllegalStateException("Both BOOTSTRAP_ADMIN_USERNAME and BOOTSTRAP_ADMIN_PASSWORD must be configured.");
    }
    if (!username.matches("[a-z0-9._-]{3,80}") || password.length() < 12 || password.length() > 72) {
      throw new IllegalStateException("Bootstrap admin username must be 3-80 characters and password 12-72 characters.");
    }
    if (accounts.findAccountByUsername(username).isEmpty()) {
      accounts.insertAccount(
          "ADMIN-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase(),
          username,
          name.isEmpty() ? "Farm Administrator" : name,
          passwordEncoder.encode(password),
          "ADMIN"
      );
    }
  }
}
