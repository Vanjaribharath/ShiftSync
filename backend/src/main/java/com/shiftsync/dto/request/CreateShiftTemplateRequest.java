package com.shiftsync.dto.request;
import jakarta.validation.constraints.*;
import java.time.LocalTime;
public record CreateShiftTemplateRequest(
    @NotBlank(message="Shift name required") String name,
    @NotBlank(message="Shift code required") String code,
    @NotNull LocalTime startTime,
    @NotNull LocalTime endTime,
    String color,
    boolean isOvernight
) {}
