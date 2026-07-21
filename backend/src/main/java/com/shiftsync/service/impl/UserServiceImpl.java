package com.shiftsync.service.impl;
import com.shiftsync.dto.request.*;
import com.shiftsync.dto.response.UserResponse;
import com.shiftsync.entity.User;
import com.shiftsync.exception.*;
import com.shiftsync.repository.*;
import com.shiftsync.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class UserServiceImpl implements UserService {
    private final UserRepository userRepo;
    private final OrganizationRepository orgRepo;
    private final DepartmentRepository deptRepo;
    private final TeamRepository teamRepo;
    private final RoleRepository roleRepo;

    private UserResponse toResponse(User u) {
        return new UserResponse(
            u.getId(), u.getEmployeeCode(), u.getFirstName(), u.getLastName(),
            u.getEmail(), u.getPhone(), u.getLevel(), u.getDefaultShift(),
            u.isWfhEligible(), u.isActive(), u.isVerified(),
            u.getJoinDate(), u.getCreatedAt(),
            u.getDepartment() != null ? u.getDepartment().getName() : null,
            u.getTeam()       != null ? u.getTeam().getName()       : null,
            u.getRole()       != null ? u.getRole().getName()        : null,
            u.getRole()       != null ? u.getRole().getSystemRole()  : "EMPLOYEE",
            u.getManager()    != null ? u.getManager().getFullName() : null
        );
    }

    @Override
    @Transactional(readOnly = true)
    public Page<UserResponse> listUsers(UUID orgId, int page, int size, String search) {
        Pageable p = PageRequest.of(page, size, Sort.by("firstName","lastName"));
        if (search != null && !search.isBlank())
            return userRepo.search(orgId, search.trim(), p).map(this::toResponse);
        return userRepo.findByOrganizationIdAndIsActiveTrue(orgId, p).map(this::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getUser(UUID id) {
        return toResponse(userRepo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id)));
    }

    @Override
    public UserResponse createUser(UUID orgId, CreateUserRequest req) {
        if (userRepo.findByEmail(req.email()).isPresent())
            throw new BadRequestException("Email already exists: " + req.email());
        var org  = orgRepo.findById(orgId).orElseThrow();
        var user = User.builder().organization(org)
            .firstName(req.firstName()).lastName(req.lastName()).email(req.email())
            .phone(req.phone()).employeeCode(req.employeeCode()).level(req.level())
            .defaultShift(req.defaultShift()).wfhEligible(req.wfhEligible())
            .joinDate(req.joinDate()).isVerified(false).isActive(true).build();
        if (req.departmentId() != null)
            deptRepo.findById(req.departmentId()).ifPresent(user::setDepartment);
        if (req.teamId() != null)
            teamRepo.findById(req.teamId()).ifPresent(user::setTeam);
        if (req.roleId() != null)
            roleRepo.findById(req.roleId()).ifPresent(user::setRole);
        if (req.managerId() != null)
            userRepo.findById(req.managerId()).ifPresent(user::setManager);
        return toResponse(userRepo.save(user));
    }

    @Override
    public UserResponse updateUser(UUID id, UpdateUserRequest req) {
        User user = userRepo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (req.firstName()  != null) user.setFirstName(req.firstName());
        if (req.lastName()   != null) user.setLastName(req.lastName());
        if (req.phone()      != null) user.setPhone(req.phone());
        if (req.level()      != null) user.setLevel(req.level());
        if (req.defaultShift() != null) user.setDefaultShift(req.defaultShift());
        user.setWfhEligible(req.wfhEligible());
        if (req.joinDate()   != null) user.setJoinDate(req.joinDate());
        if (req.departmentId() != null)
            deptRepo.findById(req.departmentId()).ifPresent(user::setDepartment);
        if (req.teamId() != null)
            teamRepo.findById(req.teamId()).ifPresent(user::setTeam);
        if (req.roleId() != null)
            roleRepo.findById(req.roleId()).ifPresent(user::setRole);
        return toResponse(userRepo.save(user));
    }

    @Override
    public void deactivateUser(UUID id) {
        User user = userRepo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setActive(false);
        userRepo.save(user);
    }

    @Override
    public void reactivateUser(UUID id) {
        User user = userRepo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setActive(true);
        userRepo.save(user);
    }
}
