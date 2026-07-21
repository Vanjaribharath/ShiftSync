package com.shiftsync.controller;
import com.shiftsync.dto.response.DashboardResponse;
import com.shiftsync.entity.Organization;
import com.shiftsync.repository.*;
import com.shiftsync.security.JwtUtil;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.UUID;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@Tag(name = "Dashboard")
@SecurityRequirement(name = "bearerAuth")
public class DashboardController {
    private final UserRepository userRepo;
    private final DepartmentRepository deptRepo;
    private final TeamRepository teamRepo;
    private final OrganizationRepository orgRepo;
    private final JwtUtil jwtUtil;

    @GetMapping
    @Operation(summary = "Get dashboard KPIs")
    public ResponseEntity<DashboardResponse> get(HttpServletRequest req) {
        String token = req.getHeader("Authorization").substring(7);
        UUID userId = jwtUtil.extractUserId(token);
        UUID orgId = userRepo.findById(userId).orElseThrow().getOrganization().getId();
        Organization org = orgRepo.findById(orgId).orElseThrow();
        return ResponseEntity.ok(new DashboardResponse(
            userRepo.countByOrganizationIdAndIsActiveTrue(orgId),
            deptRepo.countByOrganizationId(orgId),
            teamRepo.countByDepartmentOrganizationId(orgId),
            0L, 0L, org.isSetupComplete(), org.getName()
        ));
    }
}
