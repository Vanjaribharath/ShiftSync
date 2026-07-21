package com.shiftsync.dto.request;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.util.UUID;
public record CreateUserRequest(
    @NotBlank(message="First name required") String firstName,
    @NotBlank(message="Last name required")  String lastName,
    @NotBlank @Email(message="Valid email required") String email,
    String phone,
    String employeeCode,
    String level,
    UUID departmentId,
    UUID teamId,
    UUID roleId,
    UUID managerId,
    String defaultShift,
    boolean wfhEligible,
    LocalDate joinDate
) {}
