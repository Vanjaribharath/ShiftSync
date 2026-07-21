package com.shiftsync.service.impl;
import com.shiftsync.dto.request.*;
import com.shiftsync.dto.response.*;
import com.shiftsync.entity.*;
import com.shiftsync.exception.BadRequestException;
import com.shiftsync.repository.*;
import com.shiftsync.security.JwtUtil;
import com.shiftsync.service.SetupService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class SetupServiceImpl implements SetupService {
    private final OrganizationRepository orgRepo;
    private final UserRepository userRepo;
    private final RoleRepository roleRepo;
    private final DepartmentRepository deptRepo;
    private final TeamRepository teamRepo;
    private final ShiftTemplateRepository shiftRepo;
    private final LeavePolicyRepository leaveRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    @Override
    @Transactional(readOnly = true)
    public SetupStatusResponse getStatus() {
        if (!orgRepo.existsByIsActiveTrue()) {
            return new SetupStatusResponse(false,false,0,0,0,0,0,null,null);
        }
        Organization org = orgRepo.findFirstByIsActiveTrue().orElseThrow();
        return new SetupStatusResponse(
            org.isSetupComplete(), true,
            deptRepo.countByOrganizationId(org.getId()),
            teamRepo.countByDepartmentOrganizationId(org.getId()),
            userRepo.countByOrganizationIdAndIsActiveTrue(org.getId()),
            shiftRepo.countByOrganizationId(org.getId()),
            leaveRepo.countByOrganizationId(org.getId()),
            org.getName(), org.getTimezone()
        );
    }

    @Override
    public AuthResponse initializeOrganization(SetupOrgRequest req) {
        if (orgRepo.existsByIsActiveTrue())
            throw new BadRequestException("Organization already initialized. Please login.");

        Organization org = orgRepo.save(Organization.builder()
            .name(req.name()).timezone(req.timezone())
            .country(req.country()).currency(req.currency())
            .workingDays(req.workingDays() != null ? req.workingDays() : "MON,TUE,WED,THU,FRI")
            .weekendPolicy(req.weekendPolicy() != null ? req.weekendPolicy() : "FIXED")
            .setupComplete(false).build());

        Role superAdmin = roleRepo.save(Role.builder().organization(org)
            .name("Super Admin").systemRole("SUPER_ADMIN").permissions("[\"ALL\"]").isCustom(false).build());
        roleRepo.save(Role.builder().organization(org).name("Organization Admin")
            .systemRole("ORG_ADMIN").permissions("[]").isCustom(false).build());
        roleRepo.save(Role.builder().organization(org).name("HR")
            .systemRole("HR").permissions("[]").isCustom(false).build());
        roleRepo.save(Role.builder().organization(org).name("Delivery Manager")
            .systemRole("DM").permissions("[]").isCustom(false).build());
        roleRepo.save(Role.builder().organization(org).name("Manager")
            .systemRole("MANAGER").permissions("[]").isCustom(false).build());
        roleRepo.save(Role.builder().organization(org).name("Team Lead")
            .systemRole("TEAM_LEAD").permissions("[]").isCustom(false).build());
        roleRepo.save(Role.builder().organization(org).name("Employee")
            .systemRole("EMPLOYEE").permissions("[]").isCustom(false).build());

        User admin = userRepo.save(User.builder()
            .organization(org).role(superAdmin)
            .firstName(req.adminFirstName()).lastName(req.adminLastName())
            .email(req.adminEmail())
            .passwordHash(passwordEncoder.encode(req.adminPassword()))
            .isVerified(true).isActive(true).build());

        String token = jwtUtil.generateToken(admin.getId(), admin.getEmail(), "SUPER_ADMIN");
        return new AuthResponse(token, "Bearer", admin.getId(), admin.getEmail(),
            admin.getFullName().trim(), "SUPER_ADMIN", org.getId(), false);
    }

    @Override
    public DepartmentResponse createDepartment(CreateDepartmentRequest req) {
        Organization org = orgRepo.findFirstByIsActiveTrue()
            .orElseThrow(() -> new BadRequestException("No organization found"));
        Department dept = deptRepo.save(Department.builder()
            .organization(org).name(req.name()).code(req.code())
            .description(req.description()).isArchived(false).build());
        return new DepartmentResponse(dept.getId(), dept.getName(), dept.getCode(),
            dept.getDescription(), false, dept.getCreatedAt(), org.getName());
    }

    @Override
    public TeamResponse createTeam(CreateTeamRequest req) {
        Department dept = deptRepo.findById(req.departmentId())
            .orElseThrow(() -> new BadRequestException("Department not found"));
        Team team = teamRepo.save(Team.builder().department(dept)
            .name(req.name()).description(req.description()).isArchived(false).build());
        return new TeamResponse(team.getId(), team.getName(), team.getDescription(),
            false, team.getCreatedAt(), dept.getId(), dept.getName());
    }

    @Override
    public ShiftTemplateResponse createShiftTemplate(CreateShiftTemplateRequest req) {
        Organization org = orgRepo.findFirstByIsActiveTrue().orElseThrow();
        ShiftTemplate st = shiftRepo.save(ShiftTemplate.builder()
            .organization(org).name(req.name()).code(req.code())
            .startTime(req.startTime()).endTime(req.endTime())
            .color(req.color() != null ? req.color() : "#3b82f6")
            .isOvernight(req.isOvernight()).build());
        return new ShiftTemplateResponse(st.getId(), st.getName(), st.getCode(),
            st.getStartTime(), st.getEndTime(), st.getColor(), st.isOvernight(), true, st.getCreatedAt());
    }

    @Override
    public LeavePolicyResponse createLeavePolicy(CreateLeavePolicyRequest req) {
        Organization org = orgRepo.findFirstByIsActiveTrue().orElseThrow();
        LeavePolicy lp = leaveRepo.save(LeavePolicy.builder()
            .organization(org).name(req.name()).code(req.code())
            .daysPerYear(req.daysPerYear()).carryForward(req.carryForward())
            .maxCarry(req.maxCarry()).requiresDoc(req.requiresDoc()).build());
        return new LeavePolicyResponse(lp.getId(), lp.getName(), lp.getCode(),
            lp.getDaysPerYear(), lp.isCarryForward(), lp.getMaxCarry(),
            lp.isRequiresDoc(), true, lp.getCreatedAt());
    }

    @Override
    public SetupStatusResponse completeSetup() {
        Organization org = orgRepo.findFirstByIsActiveTrue()
            .orElseThrow(() -> new BadRequestException("No organization found"));
        org.setSetupComplete(true);
        orgRepo.save(org);
        return getStatus();
    }
}
