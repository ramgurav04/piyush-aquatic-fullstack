package com.piyushaquatic.farmapi.repository;

import com.piyushaquatic.farmapi.api.CustomerDtos.CustomerAccountDto;
import com.piyushaquatic.farmapi.api.CustomerDtos.EnquiryDto;
import com.piyushaquatic.farmapi.api.CustomerDtos.EnquiryItemDto;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class CustomerRepository {
  private final JdbcTemplate jdbc;

  public CustomerRepository(JdbcTemplate jdbc) {
    this.jdbc = jdbc;
  }

  public record CustomerAccount(
      String id,
      String email,
      String name,
      String phone,
      String accountType,
      String businessName,
      String businessDetails,
      String passwordHash,
      boolean active,
      Instant createdAt,
      Instant updatedAt
  ) {
    public CustomerAccountDto toDto() {
      return new CustomerAccountDto(
          id, email, name, phone, accountType, businessName, businessDetails,
          active, createdAt, updatedAt
      );
    }
  }

  public record ProductSnapshot(String productId, String speciesId, String productName) {}

  private record EnquiryRecord(
      String id,
      String customerId,
      String customerName,
      String customerEmail,
      Instant createdAt,
      Instant updatedAt,
      String status,
      String note
  ) {}

  public Optional<CustomerAccount> findCustomerByEmail(String email) {
    return jdbc.query(
        """
        SELECT id, email, full_name, phone, account_type, business_name, business_details,
               password_hash, active, created_at, updated_at
        FROM customer_accounts WHERE email = ?
        """,
        (rs, row) -> new CustomerAccount(
            rs.getString("id"), rs.getString("email"), rs.getString("full_name"),
            rs.getString("phone"), rs.getString("account_type"), rs.getString("business_name"),
            rs.getString("business_details"), rs.getString("password_hash"), rs.getBoolean("active"),
            rs.getTimestamp("created_at").toInstant(), rs.getTimestamp("updated_at").toInstant()),
        email
    ).stream().findFirst();
  }

  public void insertCustomer(
      String id,
      String email,
      String name,
      String phone,
      String accountType,
      String businessName,
      String businessDetails,
      String passwordHash,
      Instant now
  ) {
    jdbc.update(
        """
        INSERT INTO customer_accounts
          (id, email, full_name, phone, account_type, business_name, business_details,
           password_hash, active, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, TRUE, ?, ?)
        """,
        id, email, name, phone, accountType, businessName, businessDetails, passwordHash,
        Timestamp.from(now), Timestamp.from(now)
    );
  }

  public void updateProfile(
      String email,
      String name,
      String phone,
      String businessName,
      String businessDetails,
      Instant now
  ) {
    jdbc.update(
        """
        UPDATE customer_accounts
        SET full_name = ?, phone = ?, business_name = ?, business_details = ?, updated_at = ?
        WHERE email = ?
        """,
        name, phone, businessName, businessDetails, Timestamp.from(now), email
    );
  }

  public List<CustomerAccountDto> findAllCustomers() {
    return jdbc.query(
        """
        SELECT id, email, full_name, phone, account_type, business_name, business_details,
               active, created_at, updated_at
        FROM customer_accounts ORDER BY created_at DESC
        """,
        (rs, row) -> new CustomerAccountDto(
            rs.getString("id"), rs.getString("email"), rs.getString("full_name"),
            rs.getString("phone"), rs.getString("account_type"), rs.getString("business_name"),
            rs.getString("business_details"), rs.getBoolean("active"),
            rs.getTimestamp("created_at").toInstant(), rs.getTimestamp("updated_at").toInstant())
    );
  }

  public ProductSnapshot findProductSnapshot(String productId) {
    return jdbc.query(
        """
        SELECT l.id AS product_id, s.id AS species_id, s.name AS product_name
        FROM product_listings l
        JOIN fish_species s ON s.id = l.species_id
        WHERE l.id = ?
        """,
        (rs, row) -> new ProductSnapshot(
            rs.getString("product_id"), rs.getString("species_id"), rs.getString("product_name")),
        productId
    ).stream().findFirst().orElse(null);
  }

  public void insertEnquiry(
      String id,
      String customerId,
      String note,
      Instant now
  ) {
    jdbc.update(
        """
        INSERT INTO customer_orders (id, customer_id, status, note, created_at, updated_at)
        VALUES (?, ?, 'PENDING', ?, ?, ?)
        """,
        id, customerId, note, Timestamp.from(now), Timestamp.from(now)
    );
  }

  public void insertEnquiryItem(
      String enquiryId,
      ProductSnapshot product,
      int quantity
  ) {
    jdbc.update(
        """
        INSERT INTO customer_order_items
          (enquiry_id, product_id, species_id, product_name, quantity)
        VALUES (?, ?, ?, ?, ?)
        """,
        enquiryId, product.productId(), product.speciesId(), product.productName(), quantity
    );
  }

  public List<EnquiryDto> findEnquiriesForCustomer(String customerId) {
    return findEnquiries(
        """
        WHERE o.customer_id = ?
        ORDER BY o.created_at DESC
        """,
        customerId
    );
  }

  public List<EnquiryDto> findAllEnquiries() {
    return findEnquiries("ORDER BY o.created_at DESC");
  }

  public Optional<EnquiryDto> findEnquiry(String enquiryId) {
    return findEnquiries("WHERE o.id = ?", enquiryId).stream().findFirst();
  }

  public boolean updateEnquiryStatus(String enquiryId, String status, Instant updatedAt) {
    return jdbc.update(
        "UPDATE customer_orders SET status = ?, updated_at = ? WHERE id = ?",
        status, Timestamp.from(updatedAt), enquiryId
    ) == 1;
  }

  private List<EnquiryDto> findEnquiries(String where, Object... args) {
    List<EnquiryRecord> records = jdbc.query(
        """
        SELECT o.id, o.customer_id, c.full_name AS customer_name, c.email AS customer_email,
               o.created_at, o.updated_at, o.status, o.note
        FROM customer_orders o
        JOIN customer_accounts c ON c.id = o.customer_id
        """ + where,
        (rs, row) -> new EnquiryRecord(
            rs.getString("id"), rs.getString("customer_id"), rs.getString("customer_name"),
            rs.getString("customer_email"), rs.getTimestamp("created_at").toInstant(),
            rs.getTimestamp("updated_at").toInstant(), rs.getString("status"), rs.getString("note")),
        args
    );
    return records.stream().map(record -> new EnquiryDto(
        record.id(), record.customerId(), record.customerName(), record.customerEmail(),
        record.createdAt(), record.updatedAt(), record.status(), record.note(), findItems(record.id())
    )).toList();
  }

  private List<EnquiryItemDto> findItems(String enquiryId) {
    return jdbc.query(
        """
        SELECT product_id, species_id, product_name, quantity
        FROM customer_order_items WHERE enquiry_id = ? ORDER BY id
        """,
        (rs, row) -> new EnquiryItemDto(
            rs.getString("product_id"), rs.getString("species_id"),
            rs.getString("product_name"), rs.getInt("quantity")),
        enquiryId
    );
  }
}
