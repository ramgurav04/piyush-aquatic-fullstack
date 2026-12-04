package com.piyushaquatic.farmapi.api;

import com.piyushaquatic.farmapi.api.CustomerDtos.EnquiryDto;
import com.piyushaquatic.farmapi.api.CustomerDtos.EnquiryRequest;
import com.piyushaquatic.farmapi.api.CustomerDtos.UpdateEnquiryStatusRequest;
import com.piyushaquatic.farmapi.service.CustomerService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class CustomerOrderController {
  private final CustomerService customers;

  public CustomerOrderController(CustomerService customers) {
    this.customers = customers;
  }

  @PostMapping("/api/v1/customer/orders")
  public ResponseEntity<EnquiryDto> createEnquiry(
      @Valid @RequestBody EnquiryRequest request,
      @AuthenticationPrincipal UserDetails principal
  ) {
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(customers.createEnquiry(principal.getUsername(), request));
  }

  @GetMapping("/api/v1/customer/orders")
  public List<EnquiryDto> customerEnquiries(@AuthenticationPrincipal UserDetails principal) {
    return customers.getCustomerEnquiries(principal.getUsername());
  }

  @GetMapping("/api/v1/admin/customers")
  public List<com.piyushaquatic.farmapi.api.CustomerDtos.CustomerAccountDto> customers() {
    return customers.getCustomers();
  }

  @GetMapping("/api/v1/admin/orders")
  public List<EnquiryDto> allEnquiries() {
    return customers.getAllEnquiries();
  }

  @PatchMapping("/api/v1/admin/orders/{id}")
  public EnquiryDto updateStatus(
      @PathVariable String id,
      @Valid @RequestBody UpdateEnquiryStatusRequest request
  ) {
    return customers.updateEnquiryStatus(id, request.status());
  }
}
