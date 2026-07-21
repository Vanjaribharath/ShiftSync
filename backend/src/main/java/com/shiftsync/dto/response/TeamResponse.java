package com.shiftsync.dto.response;
import java.time.Instant;
import java.util.UUID;
public record TeamResponse(
    UUID id, String name, String description, boolean isArchived,
    Instant createdAt, UUID departmentId, String departmentName
) {}
