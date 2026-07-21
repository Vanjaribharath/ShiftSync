package com.shiftsync.dto.request;
import jakarta.validation.constraints.*;
public record LoginRequest(
    @NotBlank(message="Email required") @Email(message="Valid email required") String email,
    @NotBlank(message="Password required") String password
) {}
