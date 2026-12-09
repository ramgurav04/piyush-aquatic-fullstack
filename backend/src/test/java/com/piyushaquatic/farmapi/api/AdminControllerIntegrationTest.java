package com.piyushaquatic.farmapi.api;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.security.test.context.support.WithMockUser;

@SpringBootTest(properties = {
    "spring.datasource.url=jdbc:h2:mem:admin-data-test;MODE=MySQL;DB_CLOSE_DELAY=-1",
    "app.cors.allowed-origin= http://localhost:5173, , https://farm.example "
})
@AutoConfigureMockMvc
@WithMockUser(roles = "ADMIN")
class AdminControllerIntegrationTest {
  @Autowired private MockMvc mockMvc;
  @Autowired private JdbcTemplate jdbc;

  @BeforeEach
  void clearRecords() {
    jdbc.update("DELETE FROM stock_records");
    jdbc.update("DELETE FROM breeding_batches");
    jdbc.update("DELETE FROM product_listings");
    jdbc.update("DELETE FROM fish_species");
  }

  @Test
  void persistsSpeciesListingBatchesAndStockAndComposesCatalogAvailability() throws Exception {
    mockMvc.perform(post("/api/v1/admin/species").with(csrf())
            .contentType(MediaType.APPLICATION_JSON)
            .content("""
                {
                  "species": {
                    "id": "pearl-gourami",
                    "name": "Pearl Gourami",
                    "scientificName": "Trichopodus leerii",
                    "category": "Cichlid",
                    "tempRangeCelsius": "24°C - 28°C",
                    "phRange": "6.0 - 8.0",
                    "careLevel": "Moderate"
                  },
                  "listing": {
                    "id": "pearl-gourami",
                    "speciesId": "pearl-gourami",
                    "description": "A peaceful freshwater fish.",
                    "imageUrl": "https://example.com/pearl-gourami.jpg",
                    "priceLabel": "Price shared on enquiry",
                    "featured": true
                  }
                }
                """))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.id").value("pearl-gourami"));

    mockMvc.perform(post("/api/v1/admin/breeding-batches").with(csrf())
            .contentType(MediaType.APPLICATION_JSON)
            .content("""
                {
                  "speciesId": "pearl-gourami",
                  "tankId": "T-07",
                  "startDate": "2026-11-30",
                  "fryCount": 18,
                  "status": "Fry",
                  "notes": "First batch"
                }
                """))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.id").isNotEmpty())
        .andExpect(jsonPath("$.speciesId").value("pearl-gourami"));

    mockMvc.perform(get("/api/v1/admin/breeding-batches"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$", hasSize(1)));

    mockMvc.perform(post("/api/v1/admin/stock-records").with(csrf())
            .contentType(MediaType.APPLICATION_JSON)
            .content("""
                {
                  "speciesId": "pearl-gourami",
                  "tankId": "T-07",
                  "onHand": 10,
                  "reserved": 7,
                  "unsellable": 4,
                  "condition": "Good"
                }
                """))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.message").value(
            "Reserved and unsellable quantities cannot exceed the on-hand quantity."));

    mockMvc.perform(post("/api/v1/admin/stock-records").with(csrf())
            .contentType(MediaType.APPLICATION_JSON)
            .content("""
                {
                  "speciesId": "pearl-gourami",
                  "tankId": "T-07",
                  "onHand": 20,
                  "reserved": 3,
                  "unsellable": 2,
                  "condition": "Good"
                }
                """))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.id").isNotEmpty())
        .andExpect(jsonPath("$.lastUpdated").isNotEmpty());

    mockMvc.perform(get("/api/v1/admin/stock-records"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$", hasSize(1)));

    mockMvc.perform(get("/api/v1/catalog"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[0].speciesId").value("pearl-gourami"))
        .andExpect(jsonPath("$[0].sellableQuantity").value(15))
        .andExpect(jsonPath("$[0].availabilityStatus").value("In Stock"));
  }

  @Test
  void rejectsMismatchedSpeciesListingIdsWithoutCreatingPartialRecords() throws Exception {
    mockMvc.perform(post("/api/v1/admin/species").with(csrf())
            .contentType(MediaType.APPLICATION_JSON)
            .content("""
                {
                  "species": {
                    "id": "pearl-gourami",
                    "name": "Pearl Gourami",
                    "scientificName": "Trichopodus leerii",
                    "category": "Cichlid"
                  },
                  "listing": {
                    "id": "wrong-id",
                    "speciesId": "pearl-gourami",
                    "description": "A peaceful freshwater fish.",
                    "imageUrl": "https://example.com/pearl-gourami.jpg",
                    "priceLabel": "Price shared on enquiry",
                    "featured": false
                  }
                }
                """))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.message").value("Species and catalog listing IDs must match."));

    mockMvc.perform(get("/api/v1/admin/species"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$", hasSize(0)));
  }

  @Test
  void excludesQuarantineAndObservationStockFromCatalogAndReservations() throws Exception {
    createPearlGourami();
    createStock("T-GOOD", 10, 1, 0, "Good");
    createStock("T-QUARANTINE", 100, 0, 0, "Quarantine");
    createStock("T-OBSERVATION", 100, 0, 0, "Observation");

    mockMvc.perform(get("/api/v1/catalog"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[0].sellableQuantity").value(9));

    mockMvc.perform(post("/api/v1/admin/stock-records/reservations").with(csrf())
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"speciesId\":\"pearl-gourami\",\"quantity\":10}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$").value(false));

    org.junit.jupiter.api.Assertions.assertEquals(1, jdbc.queryForObject(
        "SELECT reserved_count FROM stock_records WHERE tank_id = 'T-GOOD'", Integer.class));
    org.junit.jupiter.api.Assertions.assertEquals(0, jdbc.queryForObject(
        "SELECT reserved_count FROM stock_records WHERE tank_id = 'T-QUARANTINE'", Integer.class));
  }

  @Test
  void rejectsWhitespaceOnlyTankIdsWhenUpdatingStock() throws Exception {
    createPearlGourami();
    createStock("T-08", 10, 0, 0, "Good");
    String stockId = jdbc.queryForObject(
        "SELECT id FROM stock_records WHERE tank_id = 'T-08'", String.class);

    mockMvc.perform(patch("/api/v1/admin/stock-records/" + stockId).with(csrf())
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"tankId\":\"   \"}"))
        .andExpect(status().isBadRequest());
  }

  @Test
  void updatesAndDeletesStockRecordOnlyAfterAnExplicitAdminRequest() throws Exception {
    createPearlGourami();
    createStock("T-09", 12, 2, 1, "Good");
    String stockId = jdbc.queryForObject(
        "SELECT id FROM stock_records WHERE tank_id = 'T-09'", String.class);

    mockMvc.perform(patch("/api/v1/admin/stock-records/" + stockId).with(csrf())
            .contentType(MediaType.APPLICATION_JSON)
            .content("""
                {"tankId":"T-10","onHand":14,"reserved":2,"unsellable":1,"condition":"Excellent"}
                """))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.tankId").value("T-10"))
        .andExpect(jsonPath("$.onHand").value(14));

    mockMvc.perform(get("/api/v1/admin/stock-records"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$", hasSize(1)));

    mockMvc.perform(delete("/api/v1/admin/stock-records/" + stockId).with(csrf()))
        .andExpect(status().isNoContent());
    mockMvc.perform(get("/api/v1/admin/stock-records"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$", hasSize(0)));
    mockMvc.perform(delete("/api/v1/admin/stock-records/" + stockId).with(csrf()))
        .andExpect(status().isNotFound());
  }

  @Test
  void updatesSpeciesAndBlocksDeletionWhileRelatedRecordsExist() throws Exception {
    createPearlGourami();

    mockMvc.perform(patch("/api/v1/admin/species/pearl-gourami").with(csrf())
            .contentType(MediaType.APPLICATION_JSON)
            .content("""
                {
                  "id": "pearl-gourami",
                  "name": "Pearl Gourami Updated",
                  "scientificName": "Trichopodus leerii",
                  "category": "Cichlid",
                  "tempRangeCelsius": "24°C - 28°C",
                  "phRange": "6.0 - 8.0",
                  "careLevel": "Moderate"
                }
                """))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.name").value("Pearl Gourami Updated"));

    mockMvc.perform(delete("/api/v1/admin/species/pearl-gourami").with(csrf()))
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.message").value(
            org.hamcrest.Matchers.containsString("catalog listing")));

    mockMvc.perform(get("/api/v1/admin/species"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$", hasSize(1)))
        .andExpect(jsonPath("$[0].name").value("Pearl Gourami Updated"));
  }

  @Test
  void updatesAndDeletesBreedingBatchWithoutChangingItsIdentifier() throws Exception {
    createPearlGourami();
    mockMvc.perform(post("/api/v1/admin/breeding-batches").with(csrf())
            .contentType(MediaType.APPLICATION_JSON)
            .content("""
                {
                  "speciesId": "pearl-gourami",
                  "tankId": "T-07",
                  "startDate": "2026-11-30",
                  "fryCount": 18,
                  "status": "Fry",
                  "notes": "First batch"
                }
                """))
        .andExpect(status().isCreated());
    String batchId = jdbc.queryForObject("SELECT id FROM breeding_batches", String.class);

    mockMvc.perform(patch("/api/v1/admin/breeding-batches/" + batchId).with(csrf())
            .contentType(MediaType.APPLICATION_JSON)
            .content("""
                {
                  "id": "%s",
                  "speciesId": "pearl-gourami",
                  "tankId": "T-08",
                  "startDate": "2026-12-01",
                  "fryCount": 22,
                  "status": "Juvenile",
                  "notes": "Updated batch"
                }
                """.formatted(batchId)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.id").value(batchId))
        .andExpect(jsonPath("$.tankId").value("T-08"))
        .andExpect(jsonPath("$.fryCount").value(22));

    mockMvc.perform(delete("/api/v1/admin/breeding-batches/" + batchId).with(csrf()))
        .andExpect(status().isNoContent());
    mockMvc.perform(get("/api/v1/admin/breeding-batches"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$", hasSize(0)));
  }

  @Test
  @WithMockUser(roles = "STAFF")
  void deniesStaffAccessToStockDeletion() throws Exception {
    mockMvc.perform(delete("/api/v1/admin/stock-records/STK-EXAMPLE").with(csrf()))
        .andExpect(status().isForbidden());
  }

  @Test
  void corsAllowsPutAndConfiguredMultipleOriginsAndHealthIsPublic() throws Exception {
    mockMvc.perform(options("/api/v1/admin/stock-records/example")
            .header("Origin", "https://farm.example")
            .header("Access-Control-Request-Method", "PUT"))
        .andExpect(status().isOk())
        .andExpect(header().string("Access-Control-Allow-Origin", "https://farm.example"))
        .andExpect(header().string(
            "Access-Control-Allow-Methods",
            org.hamcrest.Matchers.containsString("PUT")));

    mockMvc.perform(options("/api/v1/admin/stock-records/example")
            .header("Origin", "https://farm.example")
            .header("Access-Control-Request-Method", "DELETE"))
        .andExpect(status().isOk())
        .andExpect(header().string(
            "Access-Control-Allow-Methods",
            org.hamcrest.Matchers.containsString("DELETE")));

    mockMvc.perform(options("/api/v1/admin/stock-records/example")
            .header("Origin", "http://localhost:5173")
            .header("Access-Control-Request-Method", "PUT"))
        .andExpect(status().isOk())
        .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5173"));

    mockMvc.perform(get("/actuator/health"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.status").value("UP"));
  }

  private void createPearlGourami() throws Exception {
    mockMvc.perform(post("/api/v1/admin/species").with(csrf())
            .contentType(MediaType.APPLICATION_JSON)
            .content("""
                {
                  "species": {
                    "id": "pearl-gourami",
                    "name": "Pearl Gourami",
                    "scientificName": "Trichopodus leerii",
                    "category": "Cichlid"
                  },
                  "listing": {
                    "id": "pearl-gourami",
                    "speciesId": "pearl-gourami",
                    "description": "A peaceful freshwater fish.",
                    "imageUrl": "https://example.com/pearl-gourami.jpg",
                    "priceLabel": "Price shared on enquiry",
                    "featured": true
                  }
                }
                """))
        .andExpect(status().isCreated());
  }

  private void createStock(String tankId, int onHand, int reserved, int unsellable, String condition)
      throws Exception {
    mockMvc.perform(post("/api/v1/admin/stock-records").with(csrf())
            .contentType(MediaType.APPLICATION_JSON)
            .content("""
                {
                  "speciesId": "pearl-gourami",
                  "tankId": "%s",
                  "onHand": %d,
                  "reserved": %d,
                  "unsellable": %d,
                  "condition": "%s"
                }
                """.formatted(tankId, onHand, reserved, unsellable, condition)))
        .andExpect(status().isCreated());
  }
}
