package com.shiftsync.controller;
import com.shiftsync.dto.request.*;
import com.shiftsync.dto.response.*;
import com.shiftsync.service.SetupService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/setup")
@RequiredArgsConstructor
@Tag(name = "Setup Wizard", description = "First-time configuration - no authentication required")
public class SetupController {
    private final SetupService setupService;

    @GetMapping("/status")
    @Operation(summary = "Get current setup status and step completion")
    public ResponseEntity<SetupStatusResponse> status() {
        return ResponseEntity.ok(setupService.getStatus());
    }

    @PostMapping("/initialize")
    @Operation(summary = "Step 1: Create organization and super admin account")
    public ResponseEntity<AuthResponse> initialize(@Valid @RequestBody SetupOrgRequest req) {
        return ResponseEntity.ok(setupService.initializeOrganization(req));
    }

    @PostMapping("/departments")
    @Operation(summary = "Step 2: Create a department")
    public ResponseEntity<DepartmentResponse> createDept(@Valid @RequestBody CreateDepartmentRequest req) {
        return ResponseEntity.ok(setupService.createDepartment(req));
    }

    @PostMapping("/teams")
    @Operation(summary = "Step 3: Create a team within a department")
    public ResponseEntity<TeamResponse> createTeam(@Valid @RequestBody CreateTeamRequest req) {
        return ResponseEntity.ok(setupService.createTeam(req));
    }

    @PostMapping("/shift-templates")
    @Operation(summary = "Step 4: Create shift template (Morning, Evening, Night...)")
    public ResponseEntity<ShiftTemplateResponse> createShift(@Valid @RequestBody CreateShiftTemplateRequest req) {
        return ResponseEntity.ok(setupService.createShiftTemplate(req));
    }

    @PostMapping("/leave-policies")
    @Operation(summary = "Step 5: Create leave policy (CL, SL, EL...)")
    public ResponseEntity<LeavePolicyResponse> createLeavePolicy(@Valid @RequestBody CreateLeavePolicyRequest req) {
        return ResponseEntity.ok(setupService.createLeavePolicy(req));
    }

    @PostMapping("/complete")
    @Operation(summary = "Step 6: Mark setup complete and unlock dashboard")
    public ResponseEntity<SetupStatusResponse> complete() {
        return ResponseEntity.ok(setupService.completeSetup());
    }
}
