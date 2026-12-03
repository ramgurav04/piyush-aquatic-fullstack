package com.piyushaquatic.farmapi.api;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.mock.web.MockHttpSession;

@SpringBootTest(properties = {
    "spring.datasource.url=jdbc:h2:mem:team-api-test;MODE=MySQL;DB_CLOSE_DELAY=-1",
    "app.cors.allowed-origin=http://localhost:5173"
})
@AutoConfigureMockMvc
class TeamControllerIntegrationTest {
  @Autowired private MockMvc mockMvc;
  @Autowired private JdbcTemplate jdbc;
  @Autowired private PasswordEncoder passwordEncoder;
  @Autowired private ObjectMapper objectMapper;

  @BeforeEach
  void prepareAccounts() {
    jdbc.update("DELETE FROM work_assignments");
    jdbc.update("DELETE FROM farm_users");
    jdbc.update(
        "INSERT INTO farm_users (id, username, display_name, password_hash, role) VALUES (?, ?, ?, ?, ?)",
        "admin-1", "admin", "Farm Admin", passwordEncoder.encode("AdminPassword123!"), "ADMIN"
    );
    jdbc.update(
        "INSERT INTO farm_users (id, username, display_name, password_hash, role) VALUES (?, ?, ?, ?, ?)",
        "staff-1", "staff-one", "Staff One", passwordEncoder.encode("StaffPassword123!"), "STAFF"
    );
    jdbc.update(
        "INSERT INTO farm_users (id, username, display_name, password_hash, role) VALUES (?, ?, ?, ?, ?)",
        "staff-2", "staff-two", "Staff Two", passwordEncoder.encode("StaffPassword456!"), "STAFF"
    );
  }

  @Test
  void requiresAuthenticationForAdministrativeData() throws Exception {
    mockMvc.perform(get("/api/v1/admin/staff"))
        .andExpect(status().isUnauthorized());
    mockMvc.perform(get("/api/v1/catalog"))
        .andExpect(status().isOk());
  }

  @Test
  void adminCreatesStaffAndAssignmentsAndStaffCanOnlyUpdateTheirOwnTasks() throws Exception {
    mockMvc.perform(post("/api/v1/admin/staff")
            .with(user("admin").roles("ADMIN"))
            .with(csrf())
            .contentType(MediaType.APPLICATION_JSON)
            .content("""
                {"username":"new.staff","name":"New Staff","password":"SecureStaffPass123!"}
                """))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.username").value("new.staff"))
        .andExpect(jsonPath("$.password").doesNotExist());

    String storedHash = jdbc.queryForObject(
        "SELECT password_hash FROM farm_users WHERE username = ?",
        String.class,
        "new.staff"
    );
    org.junit.jupiter.api.Assertions.assertNotEquals("SecureStaffPass123!", storedHash);
    org.junit.jupiter.api.Assertions.assertTrue(storedHash.startsWith("$2"));

    String assignment = """
        {
          "title":"Inspect quarantine tank",
          "description":"Record observations and report issues.",
          "area":"Water quality",
          "assignedToId":"staff-1",
          "dueDate":"2026-12-10"
        }
        """;
    mockMvc.perform(post("/api/v1/admin/assignments")
            .with(user("admin").roles("ADMIN"))
            .with(csrf())
            .contentType(MediaType.APPLICATION_JSON)
            .content(assignment))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.assignedToId").value("staff-1"))
        .andExpect(jsonPath("$.status").value("OPEN"));

    mockMvc.perform(get("/api/v1/staff/assignments").with(user("staff-one").roles("STAFF")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$", hasSize(1)));
    mockMvc.perform(get("/api/v1/staff/assignments").with(user("staff-two").roles("STAFF")))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$", hasSize(0)));

    String taskId = jdbc.queryForObject(
        "SELECT id FROM work_assignments WHERE assigned_to_id = ?",
        String.class,
        "staff-1"
    );
    mockMvc.perform(patch("/api/v1/staff/assignments/" + taskId)
            .with(user("staff-two").roles("STAFF"))
            .with(csrf())
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"status\":\"COMPLETED\"}"))
        .andExpect(status().isNotFound());
    mockMvc.perform(patch("/api/v1/staff/assignments/" + taskId)
            .with(user("staff-one").roles("STAFF"))
            .with(csrf())
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"status\":\"IN_PROGRESS\"}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.status").value("IN_PROGRESS"));
  }

  @Test
  void loginCreatesSessionAndReturnsOnlyAccountProfile() throws Exception {
    MvcResult csrfResult = mockMvc.perform(get("/api/v1/auth/csrf"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.token").isNotEmpty())
        .andReturn();
    String token = objectMapper.readTree(csrfResult.getResponse().getContentAsString())
        .get("token").asText();
    Cookie csrfCookie = csrfResult.getResponse().getCookie("XSRF-TOKEN");
    org.junit.jupiter.api.Assertions.assertNotNull(csrfCookie);

    MvcResult loginResult = mockMvc.perform(post("/api/v1/auth/login")
            .cookie(csrfCookie)
            .header("X-XSRF-TOKEN", token)
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"username\":\"admin\",\"password\":\"AdminPassword123!\"}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.username").value("admin"))
        .andExpect(jsonPath("$.role").value("ADMIN"))
        .andExpect(jsonPath("$.password").doesNotExist())
        .andReturn();
    MockHttpSession session = (MockHttpSession) loginResult.getRequest().getSession(false);
    org.junit.jupiter.api.Assertions.assertNotNull(session);

    mockMvc.perform(get("/api/v1/auth/me").session(session))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.username").value("admin"));
  }
}
