package com.piyushaquatic.farmapi.api;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest(properties = {
    "spring.datasource.url=jdbc:h2:mem:customer-persistence-test;MODE=MySQL;DB_CLOSE_DELAY=-1"
})
@AutoConfigureMockMvc
class CustomerPersistenceIntegrationTest {
  @Autowired private MockMvc mockMvc;
  @Autowired private JdbcTemplate jdbc;
  @Autowired private PasswordEncoder passwordEncoder;

  @BeforeEach
  void clearCustomerRecords() {
    jdbc.update("DELETE FROM customer_order_items");
    jdbc.update("DELETE FROM customer_orders");
    jdbc.update("DELETE FROM customer_accounts");
    jdbc.update("DELETE FROM product_listings");
    jdbc.update("DELETE FROM fish_species");
  }

  @Test
  void signupNormalizesEmailHashesPasswordAndRestoresSessionWithoutExposingHash() throws Exception {
    MvcResult signup = mockMvc.perform(post("/api/v1/customer-auth/signup").with(csrf())
            .contentType(MediaType.APPLICATION_JSON)
            .content(signupJson("Alice@Example.COM")))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.email").value("alice@example.com"))
        .andExpect(jsonPath("$.role").doesNotExist())
        .andExpect(jsonPath("$.passwordHash").doesNotExist())
        .andExpect(jsonPath("$.active").value(true))
        .andReturn();

    String passwordHash = jdbc.queryForObject(
        "SELECT password_hash FROM customer_accounts WHERE email = 'alice@example.com'",
        String.class);
    org.junit.jupiter.api.Assertions.assertNotEquals("StrongPass123", passwordHash);
    org.junit.jupiter.api.Assertions.assertTrue(passwordEncoder.matches("StrongPass123", passwordHash));

    MockHttpSession session = (MockHttpSession) signup.getRequest().getSession(false);
    mockMvc.perform(get("/api/v1/customer-auth/me").session(session))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.email").value("alice@example.com"))
        .andExpect(jsonPath("$.passwordHash").doesNotExist());
  }

  @Test
  void rejectsDuplicateSignupWrongPasswordAndInactiveCustomerLogin() throws Exception {
    createCustomer("alice@example.com");
    mockMvc.perform(post("/api/v1/customer-auth/signup").with(csrf())
            .contentType(MediaType.APPLICATION_JSON)
            .content(signupJson("ALICE@example.com")))
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.message").value("An account with this email already exists."));

    mockMvc.perform(post("/api/v1/customer-auth/login").with(csrf())
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"email\":\"alice@example.com\",\"password\":\"WrongPass123\"}"))
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.message").value("Invalid username or password."));

    jdbc.update("UPDATE customer_accounts SET active = FALSE WHERE email = 'alice@example.com'");
    mockMvc.perform(post("/api/v1/customer-auth/login").with(csrf())
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"email\":\"alice@example.com\",\"password\":\"StrongPass123\"}"))
        .andExpect(status().isForbidden())
        .andExpect(jsonPath("$.message").value("This customer account is inactive."));
  }

  @Test
  void validatesSignupAndRejectsRoleMismatch() throws Exception {
    mockMvc.perform(post("/api/v1/customer-auth/signup").with(csrf())
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"email\":\"not-an-email\",\"name\":\"\",\"phone\":\"\",\"password\":\"short\"}"))
        .andExpect(status().isBadRequest());

    MockHttpSession customerSession = signup("alice@example.com");
    mockMvc.perform(get("/api/v1/admin/customers").session(customerSession))
        .andExpect(status().isForbidden());

    mockMvc.perform(get("/api/v1/customer-auth/me").with(user("farm-admin").roles("ADMIN")))
        .andExpect(status().isForbidden());
  }

  @Test
  void customerEnquiriesArePrivateAndAdminsCanApplyOnlyValidStatusTransitions() throws Exception {
    createCustomer("alice@example.com");
    createProduct();
    MockHttpSession aliceSession = login("alice@example.com");
    MvcResult created = mockMvc.perform(post("/api/v1/customer/orders").session(aliceSession).with(csrf())
            .contentType(MediaType.APPLICATION_JSON)
            .content("""
                {"items":[{"productId":"pearl-gourami","quantity":3}],"note":"Please share availability"}
                """))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.status").value("PENDING"))
        .andExpect(jsonPath("$.items[0].productName").value("Pearl Gourami"))
        .andExpect(jsonPath("$.items[0].quantity").value(3))
        .andReturn();
    String enquiryId = com.jayway.jsonpath.JsonPath.read(
        created.getResponse().getContentAsString(), "$.id");

    MockHttpSession bobSession = signup("bob@example.com");
    mockMvc.perform(get("/api/v1/customer/orders").session(bobSession))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$", hasSize(0)));
    mockMvc.perform(get("/api/v1/customer/orders").session(aliceSession))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$", hasSize(1)));
    mockMvc.perform(get("/api/v1/admin/orders").session(aliceSession))
        .andExpect(status().isForbidden());

    mockMvc.perform(patch("/api/v1/admin/orders/" + enquiryId).with(user("farm-admin").roles("ADMIN")).with(csrf())
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"status\":\"CONFIRMED\"}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.status").value("CONFIRMED"));

    mockMvc.perform(patch("/api/v1/admin/orders/" + enquiryId).with(user("farm-admin").roles("ADMIN")).with(csrf())
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"status\":\"PENDING\"}"))
        .andExpect(status().isBadRequest());
  }

  @Test
  void logsCustomerOutAndRetainsItemSnapshotsAfterCatalogChanges() throws Exception {
    createCustomer("alice@example.com");
    createProduct();
    MockHttpSession session = login("alice@example.com");
    mockMvc.perform(post("/api/v1/customer/orders").session(session).with(csrf())
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"items\":[{\"productId\":\"pearl-gourami\",\"quantity\":2}]}"))
        .andExpect(status().isCreated());

    jdbc.update("UPDATE fish_species SET name = 'Renamed fish' WHERE id = 'pearl-gourami'");
    mockMvc.perform(get("/api/v1/customer/orders").session(session))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[0].items[0].productName").value("Pearl Gourami"));

    mockMvc.perform(post("/api/v1/customer-auth/logout").session(session).with(csrf()))
        .andExpect(status().isNoContent());
  }

  private MockHttpSession signup(String email) throws Exception {
    MvcResult result = mockMvc.perform(post("/api/v1/customer-auth/signup").with(csrf())
            .contentType(MediaType.APPLICATION_JSON)
            .content(signupJson(email)))
        .andExpect(status().isCreated())
        .andReturn();
    return (MockHttpSession) result.getRequest().getSession(false);
  }

  private MockHttpSession login(String email) throws Exception {
    MvcResult result = mockMvc.perform(post("/api/v1/customer-auth/login").with(csrf())
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"email\":\"" + email + "\",\"password\":\"StrongPass123\"}"))
        .andExpect(status().isOk())
        .andReturn();
    return (MockHttpSession) result.getRequest().getSession(false);
  }

  private void createCustomer(String email) throws Exception {
    mockMvc.perform(post("/api/v1/customer-auth/signup").with(csrf())
            .contentType(MediaType.APPLICATION_JSON)
            .content(signupJson(email)))
        .andExpect(status().isCreated());
  }

  private static String signupJson(String email) {
    return """
        {
          "email": "%s",
          "name": "Alice Customer",
          "phone": "+91 9876543210",
          "password": "StrongPass123",
          "accountType": "INDIVIDUAL"
        }
        """.formatted(email);
  }

  private void createProduct() {
    jdbc.update(
        "INSERT INTO fish_species (id, name, scientific_name, category) VALUES (?, ?, ?, ?)",
        "pearl-gourami", "Pearl Gourami", "Trichopodus leerii", "Cichlid");
    jdbc.update(
        """
        INSERT INTO product_listings (id, species_id, description, image_url, price_label, featured)
        VALUES (?, ?, ?, ?, ?, FALSE)
        """,
        "pearl-gourami", "pearl-gourami", "A peaceful fish.", "https://example.com/fish.jpg",
        "Price shared on enquiry");
  }
}
