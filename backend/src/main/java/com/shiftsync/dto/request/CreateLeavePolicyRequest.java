package com.shiftsync.dto.request;
import jakarta.validation.constraints.*;
public record CreateLeavePolicyRequest(
    @NotBlank(message="Policy name required") String name,
    @NotBlank(message="Policy code required") String code,
    @Min(0) int daysPerYear,
    boolean carryForward,
    Integer maxCarry,
    boolean requiresDoc
) {}
