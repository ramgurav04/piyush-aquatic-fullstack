package com.piyushaquatic.farmapi.api;

import com.piyushaquatic.farmapi.api.TeamDtos.AssignmentDto;
import com.piyushaquatic.farmapi.api.TeamDtos.CreateAssignmentRequest;
import com.piyushaquatic.farmapi.api.TeamDtos.CreateStaffRequest;
import com.piyushaquatic.farmapi.api.TeamDtos.StaffMemberDto;
import com.piyushaquatic.farmapi.api.TeamDtos.UpdateAssignmentRequest;
import com.piyushaquatic.farmapi.repository.FarmAccountRepository;
import com.piyushaquatic.farmapi.service.TeamService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class TeamController {
  private final TeamService service;
  private final FarmAccountRepository accounts;

  public TeamController(TeamService service, FarmAccountRepository accounts) {
    this.service = service;
    this.accounts = accounts;
  }

  @GetMapping("/api/v1/admin/staff")
  public List<StaffMemberDto> staff() {
    return service.getStaff();
  }

  @PostMapping("/api/v1/admin/staff")
  public ResponseEntity<StaffMemberDto> createStaff(@Valid @RequestBody CreateStaffRequest request) {
    return ResponseEntity.status(HttpStatus.CREATED).body(service.createStaff(request));
  }

  @GetMapping("/api/v1/admin/assignments")
  public List<AssignmentDto> assignments() {
    return service.getAllAssignments();
  }

  @PostMapping("/api/v1/admin/assignments")
  public ResponseEntity<AssignmentDto> createAssignment(
      @Valid @RequestBody CreateAssignmentRequest request,
      @AuthenticationPrincipal UserDetails principal
  ) {
    FarmAccountRepository.FarmAccount admin = accounts.findAccountByUsername(principal.getUsername())
        .orElseThrow(() -> new IllegalStateException("Authenticated administrator could not be loaded."));
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(service.createAssignment(request, admin.id()));
  }

  @GetMapping("/api/v1/staff/assignments")
  public List<AssignmentDto> myAssignments(@AuthenticationPrincipal UserDetails principal) {
    FarmAccountRepository.FarmAccount staff = accounts.findAccountByUsername(principal.getUsername())
        .orElseThrow(() -> new IllegalStateException("Authenticated staff member could not be loaded."));
    return service.getAssignmentsForStaff(staff.id());
  }

  @PatchMapping("/api/v1/staff/assignments/{id}")
  public AssignmentDto updateMyAssignment(
      @PathVariable String id,
      @Valid @RequestBody UpdateAssignmentRequest request,
      @AuthenticationPrincipal UserDetails principal
  ) {
    FarmAccountRepository.FarmAccount staff = accounts.findAccountByUsername(principal.getUsername())
        .orElseThrow(() -> new IllegalStateException("Authenticated staff member could not be loaded."));
    return service.updateAssignmentStatus(id, staff.id(), request);
  }
}
