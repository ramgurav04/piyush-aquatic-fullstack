package com.piyushaquatic.farmapi.service;

import com.piyushaquatic.farmapi.api.AdminDtos.BreedingBatchDto;
import com.piyushaquatic.farmapi.api.AdminDtos.CatalogProductDto;
import com.piyushaquatic.farmapi.api.AdminDtos.CreateSpeciesRequest;
import com.piyushaquatic.farmapi.api.AdminDtos.ProductListingDto;
import com.piyushaquatic.farmapi.api.AdminDtos.SpeciesDto;
import com.piyushaquatic.farmapi.api.AdminDtos.StockRecordDto;
import com.piyushaquatic.farmapi.api.AdminDtos.StockRecordUpdateRequest;
import com.piyushaquatic.farmapi.repository.AdminRecordRepository;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminRecordService {
  private final AdminRecordRepository repository;

  public AdminRecordService(AdminRecordRepository repository) {
    this.repository = repository;
  }

  public List<SpeciesDto> getSpecies() {
    return repository.findAllSpecies();
  }

  @Transactional
  public SpeciesDto createSpecies(CreateSpeciesRequest request) {
    SpeciesDto species = request.species();
    ProductListingDto listing = request.listing();
    if (!species.id().equals(listing.id()) || !species.id().equals(listing.speciesId())) {
      throw new IllegalArgumentException("Species and catalog listing IDs must match.");
    }
    repository.insertSpecies(species);
    repository.insertListing(listing);
    return species;
  }

  public List<BreedingBatchDto> getBreedingBatches() {
    return repository.findAllBatches();
  }

  @Transactional
  public BreedingBatchDto createBreedingBatch(BreedingBatchDto request) {
    ensureSpeciesExists(request.speciesId());
    validateCounts(request.fryCount(), null, null);
    BreedingBatchDto batch = new BreedingBatchDto(
        newId("BATCH"), request.speciesId(), request.tankId(), request.startDate(),
        request.fryCount(), request.status(), request.notes()
    );
    repository.insertBatch(batch);
    return batch;
  }

  public List<StockRecordDto> getStockRecords() {
    return repository.findAllStockRecords();
  }

  @Transactional
  public StockRecordDto createStockRecord(StockRecordDto request) {
    ensureSpeciesExists(request.speciesId());
    validateCounts(request.onHand(), request.reserved(), request.unsellable());
    StockRecordDto record = new StockRecordDto(
        newId("STK"), request.speciesId(), request.tankId(), request.onHand(),
        request.reserved(), request.unsellable(), request.condition(), Instant.now()
    );
    repository.insertStockRecord(record);
    return record;
  }

  @Transactional
  public StockRecordDto updateStockRecord(String id, StockRecordUpdateRequest updates) {
    StockRecordDto existing = repository.findStockRecord(id)
        .orElseThrow(() -> new NotFoundException("Stock record was not found."));
    String speciesId = updates.speciesId() == null ? existing.speciesId() : updates.speciesId();
    String tankId = updates.tankId() == null ? existing.tankId() : updates.tankId();
    int onHand = updates.onHand() == null ? existing.onHand() : updates.onHand();
    int reserved = updates.reserved() == null ? existing.reserved() : updates.reserved();
    int unsellable = updates.unsellable() == null ? existing.unsellable() : updates.unsellable();
    String condition = updates.condition() == null ? existing.condition() : updates.condition();
    ensureSpeciesExists(speciesId);
    validateCounts(onHand, reserved, unsellable);
    StockRecordDto updated = new StockRecordDto(
        existing.id(), speciesId, tankId, onHand, reserved, unsellable, condition, Instant.now()
    );
    repository.updateStockRecord(updated);
    return updated;
  }

  @Transactional
  public boolean reserveStock(String speciesId, int quantity) {
    ensureSpeciesExists(speciesId);
    return repository.reserveAvailableStock(speciesId, quantity);
  }

  public List<CatalogProductDto> getCatalog() {
    return repository.findCatalogProducts();
  }

  public CatalogProductDto getCatalogProduct(String id) {
    return repository.findCatalogProduct(id)
        .orElseThrow(() -> new NotFoundException("Catalog product was not found."));
  }

  private void ensureSpeciesExists(String speciesId) {
    if (!repository.speciesExists(speciesId)) {
      throw new NotFoundException("Species \"" + speciesId + "\" was not found.");
    }
  }

  private static void validateCounts(Integer onHand, Integer reserved, Integer unsellable) {
    if (reserved != null && unsellable != null && onHand != null && reserved + unsellable > onHand) {
      throw new IllegalArgumentException("Reserved and unsellable quantities cannot exceed the on-hand quantity.");
    }
  }

  private static String newId(String prefix) {
    return prefix + "-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase();
  }
}
