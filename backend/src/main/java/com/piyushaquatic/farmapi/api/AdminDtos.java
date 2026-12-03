package com.piyushaquatic.farmapi.api;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.time.LocalDate;

public final class AdminDtos {
  private AdminDtos() {}

  public record SpeciesDto(
      @NotBlank @Size(max = 100) String id,
      @NotBlank @Size(max = 120) String name,
      @NotBlank @Size(max = 160) String scientificName,
      @NotBlank @Pattern(regexp = "Cichlid|Livebearer|Catfish|Arowana") String category,
      @Size(max = 60) String tempRangeCelsius,
      @Size(max = 60) String phRange,
      @Pattern(regexp = "Easy|Moderate|Advanced") String careLevel
  ) {}

  public record ProductListingDto(
      @NotBlank @Size(max = 100) String id,
      @NotBlank @Size(max = 100) String speciesId,
      @NotBlank @Size(max = 4000) String description,
      @NotBlank @Size(max = 1200) @Pattern(regexp = "https?://.+") String imageUrl,
      @NotBlank @Size(max = 120) String priceLabel,
      Boolean featured
  ) {}

  public record CreateSpeciesRequest(
      @NotNull @Valid SpeciesDto species,
      @NotNull @Valid ProductListingDto listing
  ) {}

  public record BreedingBatchDto(
      String id,
      @NotBlank @Size(max = 100) String speciesId,
      @NotBlank @Size(max = 60) String tankId,
      @NotNull LocalDate startDate,
      @NotNull @PositiveOrZero @Max(1000000) Integer fryCount,
      @NotBlank @Pattern(regexp = "Egg|Fry|Juvenile|Graded") String status,
      @Size(max = 1200) String notes
  ) {}

  public record StockRecordDto(
      String id,
      @NotBlank @Size(max = 100) String speciesId,
      @NotBlank @Size(max = 60) String tankId,
      @NotNull @PositiveOrZero @Max(10000000) Integer onHand,
      @NotNull @PositiveOrZero @Max(10000000) Integer reserved,
      @NotNull @PositiveOrZero @Max(10000000) Integer unsellable,
      @NotBlank @Pattern(regexp = "Excellent|Good|Quarantine|Observation") String condition,
      Instant lastUpdated
  ) {}

  public record StockRecordUpdateRequest(
      @Size(max = 100) String speciesId,
      @Size(max = 60) @Pattern(regexp = ".*\\S.*") String tankId,
      @PositiveOrZero @Max(10000000) Integer onHand,
      @PositiveOrZero @Max(10000000) Integer reserved,
      @PositiveOrZero @Max(10000000) Integer unsellable,
      @Pattern(regexp = "Excellent|Good|Quarantine|Observation") String condition
  ) {}

  public record StockReservationRequest(
      @NotBlank @Size(max = 100) String speciesId,
      @NotNull @Positive @Max(1000000) Integer quantity
  ) {}

  public record CatalogProductDto(
      String id,
      String speciesId,
      String name,
      String scientificName,
      String category,
      String description,
      String imageUrl,
      String priceLabel,
      String demoPriceLabel,
      boolean featured,
      int sellableQuantity,
      String availability,
      String availabilityStatus,
      String careLevel,
      String tempRangeCelsius,
      String phRange
  ) {}

  public record ApiError(String message, Object details) {}
}
