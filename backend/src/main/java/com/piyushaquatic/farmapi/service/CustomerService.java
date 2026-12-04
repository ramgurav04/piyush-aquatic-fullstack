package com.piyushaquatic.farmapi.service;

import com.piyushaquatic.farmapi.api.CustomerDtos.CustomerAccountDto;
import com.piyushaquatic.farmapi.api.CustomerDtos.EnquiryDto;
import com.piyushaquatic.farmapi.api.CustomerDtos.EnquiryRequest;
import com.piyushaquatic.farmapi.api.CustomerDtos.EnquiryItemRequest;
import com.piyushaquatic.farmapi.api.CustomerDtos.CustomerProfileUpdateRequest;
import com.piyushaquatic.farmapi.api.CustomerDtos.SignupRequest;
import com.piyushaquatic.farmapi.repository.CustomerRepository;
import com.piyushaquatic.farmapi.repository.CustomerRepository.CustomerAccount;
import com.piyushaquatic.farmapi.repository.CustomerRepository.ProductSnapshot;
import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CustomerService {
  private final CustomerRepository repository;
  private final PasswordEncoder passwordEncoder;

  public CustomerService(CustomerRepository repository, PasswordEncoder passwordEncoder) {
    this.repository = repository;
    this.passwordEncoder = passwordEncoder;
  }

  @Transactional
  public CustomerAccountDto register(SignupRequest request) {
    String email = normalizeEmail(request.email());
    if (repository.findCustomerByEmail(email).isPresent()) {
      throw new DuplicateEmailException();
    }
    if ("BUSINESS".equals(request.accountType())
        && (request.businessName() == null || request.businessName().isBlank())) {
      throw new IllegalArgumentException("Business customers must provide a business name.");
    }
    Instant now = Instant.now();
    try {
      repository.insertCustomer(
          newId("CUS"), email, request.name().trim(), request.phone().trim(), request.accountType(),
          cleanOptional(request.businessName()), cleanOptional(request.businessDetails()),
          passwordEncoder.encode(request.password()), now
      );
    } catch (DuplicateKeyException exception) {
      throw new DuplicateEmailException();
    }
    return requireCustomer(email).toDto();
  }

  public CustomerAccount findCustomer(String email) {
    return repository.findCustomerByEmail(normalizeEmail(email))
        .orElseThrow(() -> new NotFoundException("Customer account was not found."));
  }

  public CustomerAccount requireActiveCustomer(String email) {
    CustomerAccount account = findCustomer(email);
    if (!account.active()) {
      throw new InactiveCustomerException();
    }
    return account;
  }

  @Transactional
  public CustomerAccountDto updateProfile(String email, CustomerProfileUpdateRequest request) {
    CustomerAccount existing = requireActiveCustomer(email);
    String businessName = existing.accountType().equals("BUSINESS")
        ? cleanOptional(request.businessName()) : null;
    String businessDetails = existing.accountType().equals("BUSINESS")
        ? cleanOptional(request.businessDetails()) : null;
    if (existing.accountType().equals("BUSINESS")
        && (businessName == null || businessName.isBlank())) {
      throw new IllegalArgumentException("Business customers must provide a business name.");
    }
    repository.updateProfile(
        existing.email(), request.name().trim(), request.phone().trim(),
        businessName, businessDetails, Instant.now()
    );
    return requireCustomer(existing.email()).toDto();
  }

  public List<CustomerAccountDto> getCustomers() {
    return repository.findAllCustomers();
  }

  @Transactional
  public EnquiryDto createEnquiry(String email, EnquiryRequest request) {
    CustomerAccount customer = requireActiveCustomer(email);
    HashSet<String> productIds = new HashSet<>();
    List<ProductSnapshot> products = request.items().stream().map(EnquiryItemRequest::productId)
        .map(id -> {
          if (!productIds.add(id)) {
            throw new IllegalArgumentException("Each product can appear only once in an enquiry.");
          }
          ProductSnapshot product = repository.findProductSnapshot(id);
          if (product == null) {
            throw new NotFoundException("A requested catalog product was not found.");
          }
          return product;
        }).toList();
    String id = newId("ENQ");
    Instant now = Instant.now();
    repository.insertEnquiry(id, customer.id(), cleanOptional(request.note()), now);
    for (int index = 0; index < products.size(); index++) {
      repository.insertEnquiryItem(id, products.get(index), request.items().get(index).quantity());
    }
    return repository.findEnquiry(id)
        .orElseThrow(() -> new IllegalStateException("Created customer enquiry could not be loaded."));
  }

  public List<EnquiryDto> getCustomerEnquiries(String email) {
    CustomerAccount customer = requireActiveCustomer(email);
    return repository.findEnquiriesForCustomer(customer.id());
  }

  public List<EnquiryDto> getAllEnquiries() {
    return repository.findAllEnquiries();
  }

  @Transactional
  public EnquiryDto updateEnquiryStatus(String id, String status) {
    EnquiryDto existing = repository.findEnquiry(id)
        .orElseThrow(() -> new NotFoundException("Customer enquiry was not found."));
    boolean allowed = switch (existing.status()) {
      case "PENDING" -> status.equals("CONFIRMED") || status.equals("CANCELLED");
      case "CONFIRMED" -> status.equals("COMPLETED") || status.equals("CANCELLED");
      default -> false;
    };
    if (!allowed) {
      throw new IllegalArgumentException(
          "Invalid enquiry status transition from " + existing.status() + " to " + status + ".");
    }
    if (!repository.updateEnquiryStatus(id, status, Instant.now())) {
      throw new NotFoundException("Customer enquiry was not found.");
    }
    return repository.findEnquiry(id)
        .orElseThrow(() -> new IllegalStateException("Updated customer enquiry could not be loaded."));
  }

  private CustomerAccount requireCustomer(String email) {
    return repository.findCustomerByEmail(email)
        .orElseThrow(() -> new IllegalStateException("Created customer account could not be loaded."));
  }

  public static String normalizeEmail(String email) {
    return email.trim().toLowerCase(Locale.ROOT);
  }

  private static String cleanOptional(String value) {
    if (value == null || value.isBlank()) return null;
    return value.trim();
  }

  private static String newId(String prefix) {
    return prefix + "-" + UUID.randomUUID().toString().replace("-", "").toUpperCase(Locale.ROOT);
  }

  public static class DuplicateEmailException extends RuntimeException {}

  public static class InactiveCustomerException extends RuntimeException {}
}
