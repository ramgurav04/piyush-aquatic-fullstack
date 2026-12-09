package com.piyushaquatic.farmapi.api;

import com.piyushaquatic.farmapi.api.AdminDtos.BreedingBatchDto;
import com.piyushaquatic.farmapi.api.AdminDtos.CreateSpeciesRequest;
import com.piyushaquatic.farmapi.api.AdminDtos.SpeciesDto;
import com.piyushaquatic.farmapi.api.AdminDtos.StockRecordDto;
import com.piyushaquatic.farmapi.api.AdminDtos.StockRecordUpdateRequest;
import com.piyushaquatic.farmapi.api.AdminDtos.StockReservationRequest;
import com.piyushaquatic.farmapi.service.AdminRecordService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminController {
  private final AdminRecordService service;

  public AdminController(AdminRecordService service) {
    this.service = service;
  }

  @GetMapping("/species")
  public List<SpeciesDto> getSpecies() {
    return service.getSpecies();
  }

  @PostMapping("/species")
  public ResponseEntity<SpeciesDto> createSpecies(@Valid @RequestBody CreateSpeciesRequest request) {
    SpeciesDto created = service.createSpecies(request);
    return ResponseEntity.status(HttpStatus.CREATED).body(created);
  }

  @PatchMapping("/species/{id}")
  public SpeciesDto updateSpecies(@PathVariable String id, @Valid @RequestBody SpeciesDto updates) {
    return service.updateSpecies(id, updates);
  }

  @DeleteMapping("/species/{id}")
  public ResponseEntity<Void> deleteSpecies(@PathVariable String id) {
    service.deleteSpecies(id);
    return ResponseEntity.noContent().build();
  }

  @GetMapping("/breeding-batches")
  public List<BreedingBatchDto> getBreedingBatches() {
    return service.getBreedingBatches();
  }

  @PostMapping("/breeding-batches")
  public ResponseEntity<BreedingBatchDto> createBreedingBatch(@Valid @RequestBody BreedingBatchDto request) {
    BreedingBatchDto created = service.createBreedingBatch(request);
    return ResponseEntity.status(HttpStatus.CREATED).body(created);
  }

  @PatchMapping("/breeding-batches/{id}")
  public BreedingBatchDto updateBreedingBatch(
      @PathVariable String id,
      @Valid @RequestBody BreedingBatchDto updates
  ) {
    return service.updateBreedingBatch(id, updates);
  }

  @DeleteMapping("/breeding-batches/{id}")
  public ResponseEntity<Void> deleteBreedingBatch(@PathVariable String id) {
    service.deleteBreedingBatch(id);
    return ResponseEntity.noContent().build();
  }

  @GetMapping("/stock-records")
  public List<StockRecordDto> getStockRecords() {
    return service.getStockRecords();
  }

  @PostMapping("/stock-records")
  public ResponseEntity<StockRecordDto> createStockRecord(@Valid @RequestBody StockRecordDto request) {
    StockRecordDto created = service.createStockRecord(request);
    return ResponseEntity.status(HttpStatus.CREATED).body(created);
  }

  @PatchMapping("/stock-records/{id}")
  public StockRecordDto updateStockRecord(
      @PathVariable String id,
      @Valid @RequestBody StockRecordUpdateRequest updates
  ) {
    return service.updateStockRecord(id, updates);
  }

  @PutMapping("/stock-records/{id}")
  public StockRecordDto replaceStockRecord(
      @PathVariable String id,
      @Valid @RequestBody StockRecordUpdateRequest updates
  ) {
    return service.updateStockRecord(id, updates);
  }

  @DeleteMapping("/stock-records/{id}")
  public ResponseEntity<Void> deleteStockRecord(@PathVariable String id) {
    service.deleteStockRecord(id);
    return ResponseEntity.noContent().build();
  }

  @PostMapping("/stock-records/reservations")
  public boolean reserveStock(@Valid @RequestBody StockReservationRequest request) {
    return service.reserveStock(request.speciesId(), request.quantity());
  }
}
