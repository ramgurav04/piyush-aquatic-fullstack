package com.piyushaquatic.farmapi.service;

import com.piyushaquatic.farmapi.api.TeamDtos.AssignmentDto;
import com.piyushaquatic.farmapi.api.TeamDtos.CreateAssignmentRequest;
import com.piyushaquatic.farmapi.api.TeamDtos.CreateStaffRequest;
import com.piyushaquatic.farmapi.api.TeamDtos.StaffMemberDto;
import com.piyushaquatic.farmapi.api.TeamDtos.UpdateAssignmentRequest;
import com.piyushaquatic.farmapi.repository.FarmAccountRepository;
import java.util.List;
import java.util.UUID;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TeamService {
  private final FarmAccountRepository accounts;
  private final PasswordEncoder passwordEncoder;

  public TeamService(FarmAccountRepository accounts, PasswordEncoder passwordEncoder) {
    this.accounts = accounts;
    this.passwordEncoder = passwordEncoder;
  }

  public List<StaffMemberDto> getStaff() {
    return accounts.findStaff();
  }

  @Transactional
  public StaffMemberDto createStaff(CreateStaffRequest request) {
    String username = request.username().trim().toLowerCase(java.util.Locale.ROOT);
    accounts.insertAccount(
        newId("USR"),
        username,
        request.name().trim(),
        passwordEncoder.encode(request.password()),
        "STAFF"
    );
    return accounts.findStaffByUsername(username)
        .orElseThrow(() -> new IllegalStateException("Created staff record could not be loaded."));
  }

  public List<AssignmentDto> getAllAssignments() {
    return accounts.findAllAssignments();
  }

  public List<AssignmentDto> getAssignmentsForStaff(String staffId) {
    return accounts.findAssignmentsForStaff(staffId);
  }

  @Transactional
  public AssignmentDto createAssignment(CreateAssignmentRequest request, String adminId) {
    if (!accounts.staffExists(request.assignedToId())) {
      throw new NotFoundException("Active staff member was not found.");
    }
    String id = newId("TASK");
    accounts.insertAssignment(id, request, adminId);
    return accounts.findAssignment(id)
        .orElseThrow(() -> new IllegalStateException("Created assignment could not be loaded."));
  }

  @Transactional
  public AssignmentDto updateAssignmentStatus(
      String taskId,
      String staffId,
      UpdateAssignmentRequest request
  ) {
    int updated = accounts.updateAssignmentStatus(taskId, staffId, request.status());
    if (updated == 0) {
      throw new NotFoundException("Assignment was not found for this staff member.");
    }
    return accounts.findAssignmentForStaff(taskId, staffId)
        .orElseThrow(() -> new NotFoundException("Assignment was not found for this staff member."));
  }

  private static String newId(String prefix) {
    return prefix + "-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase();
  }
}
