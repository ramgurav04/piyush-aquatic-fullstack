package com.piyushaquatic.farmapi.repository;

import com.piyushaquatic.farmapi.api.AdminDtos.BreedingBatchDto;
import com.piyushaquatic.farmapi.api.AdminDtos.CatalogProductDto;
import com.piyushaquatic.farmapi.api.AdminDtos.ProductListingDto;
import com.piyushaquatic.farmapi.api.AdminDtos.SpeciesDto;
import com.piyushaquatic.farmapi.api.AdminDtos.StockRecordDto;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

@Repository
public class AdminRecordRepository {
  private final JdbcTemplate jdbc;

  public AdminRecordRepository(JdbcTemplate jdbc) {
    this.jdbc = jdbc;
  }

  private static final RowMapper<SpeciesDto> SPECIES_MAPPER = (rs, row) -> new SpeciesDto(
      rs.getString("id"),
      rs.getString("name"),
      rs.getString("scientific_name"),
      rs.getString("category"),
      rs.getString("temp_range_celsius"),
      rs.getString("ph_range"),
      rs.getString("care_level")
  );

  private static final RowMapper<BreedingBatchDto> BATCH_MAPPER = (rs, row) -> new BreedingBatchDto(
      rs.getString("id"),
      rs.getString("species_id"),
      rs.getString("tank_id"),
      rs.getDate("start_date").toLocalDate(),
      rs.getInt("fry_count"),
      rs.getString("status"),
      rs.getString("notes")
  );

  private static final RowMapper<StockRecordDto> STOCK_MAPPER = (rs, row) -> new StockRecordDto(
      rs.getString("id"),
      rs.getString("species_id"),
      rs.getString("tank_id"),
      rs.getInt("on_hand"),
      rs.getInt("reserved_count"),
      rs.getInt("unsellable_count"),
      rs.getString("stock_condition"),
      rs.getTimestamp("last_updated").toInstant()
  );

  public List<SpeciesDto> findAllSpecies() {
    return jdbc.query("SELECT * FROM fish_species ORDER BY name", SPECIES_MAPPER);
  }

  public Optional<SpeciesDto> findSpecies(String id) {
    return jdbc.query("SELECT * FROM fish_species WHERE id = ?", SPECIES_MAPPER, id)
        .stream().findFirst();
  }

  public void updateSpecies(SpeciesDto species) {
    jdbc.update(
        """
        UPDATE fish_species
        SET name = ?, scientific_name = ?, category = ?, temp_range_celsius = ?, ph_range = ?, care_level = ?
        WHERE id = ?
        """,
        species.name(), species.scientificName(), species.category(), species.tempRangeCelsius(),
        species.phRange(), species.careLevel(), species.id()
    );
  }

  public boolean deleteSpecies(String id) {
    return jdbc.update("DELETE FROM fish_species WHERE id = ?", id) > 0;
  }

  public boolean speciesHasReferences(String id) {
    Integer references = jdbc.queryForObject(
        """
        SELECT
          (SELECT COUNT(*) FROM product_listings WHERE species_id = ?) +
          (SELECT COUNT(*) FROM stock_records WHERE species_id = ?) +
          (SELECT COUNT(*) FROM breeding_batches WHERE species_id = ?)
        """,
        Integer.class,
        id, id, id
    );
    return references != null && references > 0;
  }

  public boolean speciesExists(String id) {
    return Boolean.TRUE.equals(jdbc.queryForObject(
        "SELECT EXISTS(SELECT 1 FROM fish_species WHERE id = ?)", Boolean.class, id));
  }

  public void insertSpecies(SpeciesDto species) {
    jdbc.update(
        """
        INSERT INTO fish_species (id, name, scientific_name, category, temp_range_celsius, ph_range, care_level)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        species.id(), species.name(), species.scientificName(), species.category(),
        species.tempRangeCelsius(), species.phRange(), species.careLevel()
    );
  }

  public void insertListing(ProductListingDto listing) {
    jdbc.update(
        """
        INSERT INTO product_listings (id, species_id, description, image_url, price_label, featured)
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        listing.id(), listing.speciesId(), listing.description(), listing.imageUrl(),
        listing.priceLabel(), Boolean.TRUE.equals(listing.featured())
    );
  }

  public List<BreedingBatchDto> findAllBatches() {
    return jdbc.query("SELECT * FROM breeding_batches ORDER BY created_at DESC", BATCH_MAPPER);
  }

  public Optional<BreedingBatchDto> findBatch(String id) {
    return jdbc.query("SELECT * FROM breeding_batches WHERE id = ?", BATCH_MAPPER, id)
        .stream().findFirst();
  }

  public void insertBatch(BreedingBatchDto batch) {
    jdbc.update(
        """
        INSERT INTO breeding_batches (id, species_id, tank_id, start_date, fry_count, status, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        batch.id(), batch.speciesId(), batch.tankId(), batch.startDate(),
        batch.fryCount(), batch.status(), batch.notes()
    );
  }

  public void updateBatch(BreedingBatchDto batch) {
    jdbc.update(
        """
        UPDATE breeding_batches
        SET species_id = ?, tank_id = ?, start_date = ?, fry_count = ?, status = ?, notes = ?
        WHERE id = ?
        """,
        batch.speciesId(), batch.tankId(), batch.startDate(), batch.fryCount(),
        batch.status(), batch.notes(), batch.id()
    );
  }

  public boolean deleteBatch(String id) {
    return jdbc.update("DELETE FROM breeding_batches WHERE id = ?", id) > 0;
  }

  public List<StockRecordDto> findAllStockRecords() {
    return jdbc.query("SELECT * FROM stock_records ORDER BY created_at DESC", STOCK_MAPPER);
  }

  public List<StockRecordDto> findStockForSpecies(String speciesId) {
    return jdbc.query("SELECT * FROM stock_records WHERE species_id = ? ORDER BY created_at DESC", STOCK_MAPPER, speciesId);
  }

  public Optional<StockRecordDto> findStockRecord(String id) {
    return jdbc.query("SELECT * FROM stock_records WHERE id = ?", STOCK_MAPPER, id)
        .stream().findFirst();
  }

  public void insertStockRecord(StockRecordDto record) {
    jdbc.update(
        """
        INSERT INTO stock_records (id, species_id, tank_id, on_hand, reserved_count, unsellable_count, stock_condition, last_updated)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        record.id(), record.speciesId(), record.tankId(), record.onHand(), record.reserved(),
        record.unsellable(), record.condition(), Timestamp.from(record.lastUpdated())
    );
  }

  public void updateStockRecord(StockRecordDto record) {
    jdbc.update(
        """
        UPDATE stock_records
        SET species_id = ?, tank_id = ?, on_hand = ?, reserved_count = ?, unsellable_count = ?, stock_condition = ?, last_updated = ?
        WHERE id = ?
        """,
        record.speciesId(), record.tankId(), record.onHand(), record.reserved(),
        record.unsellable(), record.condition(), Timestamp.from(record.lastUpdated()), record.id()
    );
  }

  public boolean deleteStockRecord(String id) {
    return jdbc.update("DELETE FROM stock_records WHERE id = ?", id) > 0;
  }

  public List<CatalogProductDto> findCatalogProducts() {
    return jdbc.query(
        """
        SELECT l.id, l.species_id, s.name, s.scientific_name, s.category, l.description,
               l.image_url, l.price_label, l.featured, s.care_level, s.temp_range_celsius, s.ph_range,
               COALESCE(SUM(CASE WHEN st.stock_condition NOT IN ('Quarantine', 'Observation')
                    AND st.on_hand > st.reserved_count + st.unsellable_count
                 THEN st.on_hand - st.reserved_count - st.unsellable_count ELSE 0 END), 0) AS sellable_quantity
        FROM product_listings l
        JOIN fish_species s ON s.id = l.species_id
        LEFT JOIN stock_records st ON st.species_id = s.id
        GROUP BY l.id, l.species_id, s.name, s.scientific_name, s.category, l.description,
                 l.image_url, l.price_label, l.featured, s.care_level, s.temp_range_celsius, s.ph_range
        ORDER BY s.name
        """,
        (rs, row) -> catalogProduct(rs)
    );
  }

  public Optional<CatalogProductDto> findCatalogProduct(String id) {
    return findCatalogProducts().stream().filter(product -> product.id().equals(id)
        || product.speciesId().equals(id)).findFirst();
  }

  public boolean reserveAvailableStock(String speciesId, int quantity) {
    List<StockRecordDto> records = jdbc.query(
        """
        SELECT * FROM stock_records
        WHERE species_id = ? AND stock_condition NOT IN ('Quarantine', 'Observation')
        ORDER BY created_at DESC FOR UPDATE
        """,
        STOCK_MAPPER,
        speciesId
    );
    int totalAvailable = records.stream()
        .mapToInt(record -> record.onHand() - record.reserved() - record.unsellable())
        .sum();
    if (totalAvailable < quantity) return false;

    int remaining = quantity;
    for (StockRecordDto record : records) {
      int available = record.onHand() - record.reserved() - record.unsellable();
      if (available <= 0) continue;
      int reserve = Math.min(available, remaining);
      updateStockRecord(new StockRecordDto(
          record.id(), record.speciesId(), record.tankId(), record.onHand(),
          record.reserved() + reserve, record.unsellable(), record.condition(), Instant.now()
      ));
      remaining -= reserve;
      if (remaining == 0) break;
    }
    return true;
  }

  private static CatalogProductDto catalogProduct(ResultSet rs) throws SQLException {
    int sellable = rs.getInt("sellable_quantity");
    String availabilityStatus;
    String availability;
    if (sellable == 0) {
      availabilityStatus = "Out of Stock";
      availability = "Currently unavailable";
    } else if (sellable < 15) {
      availabilityStatus = "Low Stock";
      availability = "Limited demo availability";
    } else {
      availabilityStatus = "In Stock";
      availability = sellable + " available for enquiry";
    }
    String priceLabel = rs.getString("price_label");
    return new CatalogProductDto(
        rs.getString("id"),
        rs.getString("species_id"),
        rs.getString("name"),
        rs.getString("scientific_name"),
        rs.getString("category"),
        rs.getString("description"),
        rs.getString("image_url"),
        priceLabel,
        priceLabel,
        rs.getBoolean("featured"),
        sellable,
        availability,
        availabilityStatus,
        rs.getString("care_level"),
        rs.getString("temp_range_celsius"),
        rs.getString("ph_range")
    );
  }
}
