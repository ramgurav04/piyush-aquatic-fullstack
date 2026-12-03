package com.piyushaquatic.farmapi.repository;

import com.piyushaquatic.farmapi.api.TeamDtos.AssignmentDto;
import com.piyushaquatic.farmapi.api.TeamDtos.CreateAssignmentRequest;
import com.piyushaquatic.farmapi.api.TeamDtos.CreateStaffRequest;
import com.piyushaquatic.farmapi.api.TeamDtos.StaffMemberDto;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class FarmAccountRepository {
  private final JdbcTemplate jdbc;

  public FarmAccountRepository(JdbcTemplate jdbc) {
    this.jdbc = jdbc;
  }

  public record FarmAccount(String id, String username, String name, String passwordHash, String role, boolean active) {}

  public Optional<FarmAccount> findAccountByUsername(String username) {
    return jdbc.query(
        "SELECT id, username, display_name, password_hash, role, active FROM farm_users WHERE username = ?",
        (rs, row) -> new FarmAccount(
            rs.getString("id"), rs.getString("username"), rs.getString("display_name"),
            rs.getString("password_hash"), rs.getString("role"), rs.getBoolean("active")),
        username
    ).stream().findFirst();
  }

  public Optional<FarmAccount> findAccountById(String id) {
    return jdbc.query(
        "SELECT id, username, display_name, password_hash, role, active FROM farm_users WHERE id = ?",
        (rs, row) -> new FarmAccount(
            rs.getString("id"), rs.getString("username"), rs.getString("display_name"),
            rs.getString("password_hash"), rs.getString("role"), rs.getBoolean("active")),
        id
    ).stream().findFirst();
  }

  public void insertAccount(String id, String username, String name, String passwordHash, String role) {
    jdbc.update(
        "INSERT INTO farm_users (id, username, display_name, password_hash, role) VALUES (?, ?, ?, ?, ?)",
        id, username, name, passwordHash, role
    );
  }

  public List<StaffMemberDto> findStaff() {
    return jdbc.query(
        """
        SELECT id, username, display_name, active, created_at
        FROM farm_users
        WHERE role = 'STAFF'
        ORDER BY display_name, username
        """,
        (rs, row) -> new StaffMemberDto(
            rs.getString("id"), rs.getString("username"), rs.getString("display_name"),
            rs.getBoolean("active"), rs.getTimestamp("created_at").toInstant())
    );
  }

  public Optional<StaffMemberDto> findStaffByUsername(String username) {
    return jdbc.query(
        """
        SELECT id, username, display_name, active, created_at
        FROM farm_users
        WHERE role = 'STAFF' AND username = ?
        """,
        (rs, row) -> new StaffMemberDto(
            rs.getString("id"), rs.getString("username"), rs.getString("display_name"),
            rs.getBoolean("active"), rs.getTimestamp("created_at").toInstant()),
        username
    ).stream().findFirst();
  }

  public boolean staffExists(String id) {
    return Boolean.TRUE.equals(jdbc.queryForObject(
        "SELECT EXISTS(SELECT 1 FROM farm_users WHERE id = ? AND role = 'STAFF' AND active = TRUE)",
        Boolean.class,
        id
    ));
  }

  public void insertAssignment(
      String id,
      CreateAssignmentRequest request,
      String createdById
  ) {
    jdbc.update(
        """
        INSERT INTO work_assignments
          (id, title, description, area, assigned_to_id, created_by_id, due_date, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'OPEN')
        """,
        id, request.title().trim(), request.description(), request.area().trim(),
        request.assignedToId(), createdById, request.dueDate()
    );
  }

  public List<AssignmentDto> findAllAssignments() {
    return jdbc.query(assignmentSelect() + " ORDER BY a.created_at DESC", FarmAccountRepository::mapAssignment);
  }

  public Optional<AssignmentDto> findAssignment(String assignmentId) {
    return jdbc.query(
        assignmentSelect() + " WHERE a.id = ?",
        FarmAccountRepository::mapAssignment,
        assignmentId
    ).stream().findFirst();
  }

  public List<AssignmentDto> findAssignmentsForStaff(String staffId) {
    return jdbc.query(
        assignmentSelect() + " WHERE a.assigned_to_id = ? ORDER BY a.created_at DESC",
        FarmAccountRepository::mapAssignment,
        staffId
    );
  }

  public Optional<AssignmentDto> findAssignmentForStaff(String taskId, String staffId) {
    return jdbc.query(
        assignmentSelect() + " WHERE a.id = ? AND a.assigned_to_id = ?",
        FarmAccountRepository::mapAssignment,
        taskId,
        staffId
    ).stream().findFirst();
  }

  public int updateAssignmentStatus(String taskId, String staffId, String status) {
    return jdbc.update(
        "UPDATE work_assignments SET status = ?, updated_at = ? WHERE id = ? AND assigned_to_id = ?",
        status, Timestamp.from(Instant.now()), taskId, staffId
    );
  }

  private static String assignmentSelect() {
    return """
        SELECT a.id, a.title, a.description, a.area, a.assigned_to_id,
               staff.display_name AS assigned_to_name, admin.display_name AS created_by_name,
               a.due_date, a.status, a.created_at, a.updated_at
        FROM work_assignments a
        JOIN farm_users staff ON staff.id = a.assigned_to_id
        JOIN farm_users admin ON admin.id = a.created_by_id
        """;
  }

  private static AssignmentDto mapAssignment(java.sql.ResultSet rs, int row) throws java.sql.SQLException {
    return new AssignmentDto(
        rs.getString("id"), rs.getString("title"), rs.getString("description"), rs.getString("area"),
        rs.getString("assigned_to_id"), rs.getString("assigned_to_name"), rs.getString("created_by_name"),
        rs.getDate("due_date") == null ? null : rs.getDate("due_date").toLocalDate(),
        rs.getString("status"), rs.getTimestamp("created_at").toInstant(),
        rs.getTimestamp("updated_at").toInstant()
    );
  }
}
