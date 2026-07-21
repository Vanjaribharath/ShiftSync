package com.shiftsync.controller;
import com.shiftsync.dto.request.*;
import com.shiftsync.dto.response.*;
import com.shiftsync.entity.*;
import com.shiftsync.exception.*;
import com.shiftsync.repository.*;
import com.shiftsync.security.JwtUtil;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/org")
@RequiredArgsConstructor
@Tag(name = "Organization Data", description = "Departments, teams, shifts, leave policies")
@SecurityRequirement(name = "bearerAuth")
public class OrgDataController {
    private final OrganizationRepository orgRepo;
    private final DepartmentRepository deptRepo;
    private final TeamRepository teamRepo;
    private final RoleRepository roleRepo;
    private final ShiftTemplateRepository shiftRepo;
    private final LeavePolicyRepository leaveRepo;
    private final UserRepository userRepo;
    private final JwtUtil jwtUtil;

    private UUID getOrgId(HttpServletRequest req) {
        String token = req.getHeader("Authorization").substring(7);
        return userRepo.findById(jwtUtil.extractUserId(token)).orElseThrow().getOrganization().getId();
    }

    // ── DEPARTMENTS ──────────────────────────────────────────────
    @GetMapping("/departments")
    @Operation(summary = "List all departments")
    public ResponseEntity<List<DepartmentResponse>> listDepts(HttpServletRequest req) {
        UUID orgId = getOrgId(req);
        return ResponseEntity.ok(deptRepo.findByOrganizationIdAndIsArchivedFalseOrderByNameAsc(orgId)
            .stream().map(d -> new DepartmentResponse(d.getId(), d.getName(), d.getCode(),
                d.getDescription(), d.isArchived(), d.getCreatedAt(),
                d.getOrganization().getName())).toList());
    }

    @PostMapping("/departments")
    @Operation(summary = "Create department")
    public ResponseEntity<DepartmentResponse> createDept(
            HttpServletRequest req, @Valid @RequestBody CreateDepartmentRequest body) {
        Organization org = orgRepo.findById(getOrgId(req)).orElseThrow();
        Department d = deptRepo.save(Department.builder().organization(org)
            .name(body.name()).code(body.code()).description(body.description())
            .isArchived(false).build());
        return ResponseEntity.ok(new DepartmentResponse(d.getId(), d.getName(), d.getCode(),
            d.getDescription(), false, d.getCreatedAt(), org.getName()));
    }

    @PutMapping("/departments/{id}/archive")
    @Operation(summary = "Archive department")
    public ResponseEntity<Void> archiveDept(@PathVariable UUID id) {
        Department d = deptRepo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
        d.setArchived(true);
        deptRepo.save(d);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/departments/{id}")
    @Operation(summary = "Delete department")
    public ResponseEntity<Void> deleteDept(@PathVariable UUID id) {
        deptRepo.deleteById(id);
        return ResponseEntity.ok().build();
    }

    // ── TEAMS ────────────────────────────────────────────────────
    @GetMapping("/teams")
    @Operation(summary = "List all teams")
    public ResponseEntity<List<TeamResponse>> listTeams(HttpServletRequest req) {
        UUID orgId = getOrgId(req);
        return ResponseEntity.ok(teamRepo.findByDepartmentOrganizationIdAndIsArchivedFalse(orgId)
            .stream().map(t -> new TeamResponse(t.getId(), t.getName(), t.getDescription(),
                t.isArchived(), t.getCreatedAt(),
                t.getDepartment().getId(), t.getDepartment().getName())).toList());
    }

    @PostMapping("/teams")
    @Operation(summary = "Create team")
    public ResponseEntity<TeamResponse> createTeam(
            HttpServletRequest req, @Valid @RequestBody CreateTeamRequest body) {
        Department dept = deptRepo.findById(body.departmentId())
            .orElseThrow(() -> new BadRequestException("Department not found"));
        Team t = teamRepo.save(Team.builder().department(dept)
            .name(body.name()).description(body.description()).isArchived(false).build());
        return ResponseEntity.ok(new TeamResponse(t.getId(), t.getName(), t.getDescription(),
            false, t.getCreatedAt(), dept.getId(), dept.getName()));
    }

    @DeleteMapping("/teams/{id}")
    @Operation(summary = "Delete team")
    public ResponseEntity<Void> deleteTeam(@PathVariable UUID id) {
        teamRepo.deleteById(id);
        return ResponseEntity.ok().build();
    }

    // ── ROLES ────────────────────────────────────────────────────
    @GetMapping("/roles")
    @Operation(summary = "List all roles")
    public ResponseEntity<List<Map<String,Object>>> listRoles(HttpServletRequest req) {
        UUID orgId = getOrgId(req);
        return ResponseEntity.ok(roleRepo.findByOrganizationIdOrderByNameAsc(orgId).stream()
            .map(r -> Map.<String,Object>of(
                "id", r.getId(), "name", r.getName(),
                "systemRole", r.getSystemRole(), "isCustom", r.isCustom()))
            .toList());
    }

    // ── SHIFT TEMPLATES ──────────────────────────────────────────
    @GetMapping("/shift-templates")
    @Operation(summary = "List all shift templates")
    public ResponseEntity<List<ShiftTemplateResponse>> listShifts(HttpServletRequest req) {
        UUID orgId = getOrgId(req);
        return ResponseEntity.ok(shiftRepo.findByOrganizationIdAndIsActiveTrueOrderByNameAsc(orgId)
            .stream().map(s -> new ShiftTemplateResponse(s.getId(), s.getName(), s.getCode(),
                s.getStartTime(), s.getEndTime(), s.getColor(), s.isOvernight(), s.isActive(),
                s.getCreatedAt())).toList());
    }

    @PostMapping("/shift-templates")
    @Operation(summary = "Create shift template")
    public ResponseEntity<ShiftTemplateResponse> createShift(
            HttpServletRequest req, @Valid @RequestBody CreateShiftTemplateRequest body) {
        Organization org = orgRepo.findById(getOrgId(req)).orElseThrow();
        ShiftTemplate s = shiftRepo.save(ShiftTemplate.builder().organization(org)
            .name(body.name()).code(body.code()).startTime(body.startTime()).endTime(body.endTime())
            .color(body.color() != null ? body.color() : "#3b82f6").isOvernight(body.isOvernight()).build());
        return ResponseEntity.ok(new ShiftTemplateResponse(s.getId(), s.getName(), s.getCode(),
            s.getStartTime(), s.getEndTime(), s.getColor(), s.isOvernight(), true, s.getCreatedAt()));
    }

    @DeleteMapping("/shift-templates/{id}")
    public ResponseEntity<Void> deleteShift(@PathVariable UUID id) {
        shiftRepo.deleteById(id);
        return ResponseEntity.ok().build();
    }

    // ── LEAVE POLICIES ───────────────────────────────────────────
    @GetMapping("/leave-policies")
    @Operation(summary = "List all leave policies")
    public ResponseEntity<List<LeavePolicyResponse>> listLeave(HttpServletRequest req) {
        UUID orgId = getOrgId(req);
        return ResponseEntity.ok(leaveRepo.findByOrganizationIdAndIsActiveTrueOrderByNameAsc(orgId)
            .stream().map(l -> new LeavePolicyResponse(l.getId(), l.getName(), l.getCode(),
                l.getDaysPerYear(), l.isCarryForward(), l.getMaxCarry(), l.isRequiresDoc(),
                l.isActive(), l.getCreatedAt())).toList());
    }

    @PostMapping("/leave-policies")
    @Operation(summary = "Create leave policy")
    public ResponseEntity<LeavePolicyResponse> createLeavePolicy(
            HttpServletRequest req, @Valid @RequestBody CreateLeavePolicyRequest body) {
        Organization org = orgRepo.findById(getOrgId(req)).orElseThrow();
        LeavePolicy lp = leaveRepo.save(LeavePolicy.builder().organization(org)
            .name(body.name()).code(body.code()).daysPerYear(body.daysPerYear())
            .carryForward(body.carryForward()).maxCarry(body.maxCarry())
            .requiresDoc(body.requiresDoc()).build());
        return ResponseEntity.ok(new LeavePolicyResponse(lp.getId(), lp.getName(), lp.getCode(),
            lp.getDaysPerYear(), lp.isCarryForward(), lp.getMaxCarry(), lp.isRequiresDoc(),
            true, lp.getCreatedAt()));
    }
}
