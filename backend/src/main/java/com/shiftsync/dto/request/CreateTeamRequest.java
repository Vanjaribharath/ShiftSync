package com.shiftsync.dto.request;
import jakarta.validation.constraints.*;
import java.util.UUID;
public record CreateTeamRequest(
    @NotBlank(message="Team name required") String name,
    String description,
    @NotNull(message="Department ID required") UUID departmentId
) {}
