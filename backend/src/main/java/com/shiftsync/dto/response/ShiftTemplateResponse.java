package com.shiftsync.dto.response;
import java.time.Instant;
import java.time.LocalTime;
import java.util.UUID;
public record ShiftTemplateResponse(
    UUID id, String name, String code,
    LocalTime startTime, LocalTime endTime,
    String color, boolean isOvernight, boolean isActive, Instant createdAt
) {}
