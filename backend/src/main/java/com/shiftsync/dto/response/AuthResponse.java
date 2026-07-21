package com.shiftsync.dto.response;
import java.util.UUID;
public record AuthResponse(
    String token,
    String tokenType,
    UUID userId,
    String email,
    String fullName,
    String role,
    UUID orgId,
    boolean setupComplete
) {}
