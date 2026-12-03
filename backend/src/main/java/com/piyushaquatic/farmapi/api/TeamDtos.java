package com.piyushaquatic.farmapi.api;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.time.LocalDate;

public final class TeamDtos {
  private TeamDtos() {}

  public record LoginRequest(
      @NotBlank @Size(max = 80) String username,
      @NotBlank @Size(max = 72) String password
  ) {}

  public record AuthenticatedUserDto(String id, String username, String name, String role) {}

  public record CreateStaffRequest(
      @NotBlank @Pattern(regexp = "[A-Za-z0-9._-]{3,80}") String username,
      @NotBlank @Size(max = 120) String name,
      @NotBlank @Size(min = 12, max = 72) String password
  ) {}

  public record StaffMemberDto(
      String id,
      String username,
      String name,
      boolean active,
      Instant createdAt
  ) {}

  public record CreateAssignmentRequest(
      @NotBlank @Size(max = 160) String title,
      @Size(max = 1200) String description,
      @NotBlank @Size(max = 60) String area,
      @NotBlank @Size(max = 100) String assignedToId,
      LocalDate dueDate
  ) {}

  public record UpdateAssignmentRequest(
      @NotBlank @Pattern(regexp = "OPEN|IN_PROGRESS|COMPLETED") String status
  ) {}

  public record AssignmentDto(
      String id,
      String title,
      String description,
      String area,
      String assignedToId,
      String assignedToName,
      String createdByName,
      LocalDate dueDate,
      String status,
      Instant createdAt,
      Instant updatedAt
  ) {}
}
