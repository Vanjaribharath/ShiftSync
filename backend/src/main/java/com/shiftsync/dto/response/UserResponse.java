package com.shiftsync.dto.response;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;
public record UserResponse(
    UUID id, String employeeCode, String firstName, String lastName,
    String email, String phone, String level, String defaultShift,
    boolean wfhEligible, boolean isActive, boolean isVerified,
    LocalDate joinDate, Instant createdAt,
    String departmentName, String teamName, String roleName, String systemRole,
    String managerName
) {}
