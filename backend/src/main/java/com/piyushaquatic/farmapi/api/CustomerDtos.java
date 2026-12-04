package com.piyushaquatic.farmapi.api;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;

public final class CustomerDtos {
  private CustomerDtos() {}

  public record SignupRequest(
      @NotBlank @Email @Size(max = 254) String email,
      @NotBlank @Size(max = 120) String name,
      @NotBlank @Size(max = 40) String phone,
      @NotBlank @Size(min = 8, max = 72) String password,
      @NotBlank @Pattern(regexp = "INDIVIDUAL|BUSINESS") String accountType,
      @Size(max = 160) String businessName,
      @Size(max = 1000) String businessDetails
  ) {}

  public record CustomerLoginRequest(
      @NotBlank @Email @Size(max = 254) String email,
      @NotBlank @Size(max = 72) String password
  ) {}

  public record CustomerProfileUpdateRequest(
      @NotBlank @Size(max = 120) String name,
      @NotBlank @Size(max = 40) String phone,
      @Size(max = 160) String businessName,
      @Size(max = 1000) String businessDetails
  ) {}

  public record CustomerAccountDto(
      String id,
      String email,
      String name,
      String phone,
      String accountType,
      String businessName,
      String businessDetails,
      boolean active,
      Instant createdAt,
      Instant updatedAt
  ) {}

  public record EnquiryItemRequest(
      @NotBlank @Size(max = 100) String productId,
      @NotNull @Min(1) @Max(99) Integer quantity
  ) {}

  public record EnquiryRequest(
      @NotEmpty @Size(max = 50) List<@Valid EnquiryItemRequest> items,
      @Size(max = 1000) String note
  ) {}

  public record EnquiryItemDto(String productId, String speciesId, String productName, int quantity) {}

  public record EnquiryDto(
      String id,
      String customerId,
      String customerName,
      String customerEmail,
      Instant createdAt,
      Instant updatedAt,
      String status,
      String note,
      List<EnquiryItemDto> items
  ) {}

  public record UpdateEnquiryStatusRequest(
      @NotBlank @Pattern(regexp = "PENDING|CONFIRMED|COMPLETED|CANCELLED") String status
  ) {}
}
