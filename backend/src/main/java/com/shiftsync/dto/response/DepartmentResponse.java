package com.shiftsync.dto.response;
import java.time.Instant;
import java.util.UUID;
public record DepartmentResponse(
    UUID id, String name, String code, String description,
    boolean isArchived, Instant createdAt, String orgName
) {}
