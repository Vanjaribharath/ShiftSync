package com.shiftsync.dto.request;
import jakarta.validation.constraints.*;
public record CreateDepartmentRequest(
    @NotBlank(message="Department name required") String name,
    String code,
    String description
) {}
