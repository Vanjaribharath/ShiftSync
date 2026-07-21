package com.shiftsync.dto.response;
import java.time.Instant;
import java.util.UUID;
public record LeavePolicyResponse(
    UUID id, String name, String code, int daysPerYear,
    boolean carryForward, Integer maxCarry, boolean requiresDoc,
    boolean isActive, Instant createdAt
) {}
