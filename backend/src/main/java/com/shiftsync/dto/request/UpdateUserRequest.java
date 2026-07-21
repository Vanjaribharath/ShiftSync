package com.shiftsync.dto.request;
import java.time.LocalDate;
import java.util.UUID;
public record UpdateUserRequest(
    String firstName, String lastName, String phone,
    String employeeCode, String level, UUID departmentId,
    UUID teamId, UUID roleId, UUID managerId,
    String defaultShift, boolean wfhEligible, LocalDate joinDate
) {}
