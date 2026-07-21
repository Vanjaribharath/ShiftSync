package com.shiftsync.dto.request;
import jakarta.validation.constraints.*;
public record SetupOrgRequest(
    @NotBlank(message="Company name required") String name,
    @NotBlank String timezone,
    @NotBlank String country,
    @NotBlank String currency,
    String workingDays,
    String weekendPolicy,
    @NotBlank(message="Admin first name required") String adminFirstName,
    @NotBlank(message="Admin last name required")  String adminLastName,
    @NotBlank @Email(message="Valid admin email required") String adminEmail,
    @NotBlank @Size(min=8, message="Password must be at least 8 characters") String adminPassword
) {}
