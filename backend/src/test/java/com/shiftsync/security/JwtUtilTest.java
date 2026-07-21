package com.shiftsync.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import java.util.UUID;
import static org.junit.jupiter.api.Assertions.*;

class JwtUtilTest {
    private JwtUtil jwtUtil;

    @BeforeEach
    void setUp() {
        jwtUtil = new JwtUtil("test-secret-key-minimum-32-characters-long", 86400000L);
    }

    @Test
    void generatesValidToken() {
        UUID userId = UUID.randomUUID();
        String token = jwtUtil.generateToken(userId, "test@example.com", "MANAGER");
        assertNotNull(token);
        assertTrue(jwtUtil.isTokenValid(token));
    }

    @Test
    void extractsEmailCorrectly() {
        UUID userId = UUID.randomUUID();
        String token = jwtUtil.generateToken(userId, "test@example.com", "MANAGER");
        assertEquals("test@example.com", jwtUtil.extractEmail(token));
    }

    @Test
    void extractsUserIdCorrectly() {
        UUID userId = UUID.randomUUID();
        String token = jwtUtil.generateToken(userId, "test@example.com", "MANAGER");
        assertEquals(userId, jwtUtil.extractUserId(token));
    }

    @Test
    void invalidTokenFailsValidation() {
        assertFalse(jwtUtil.isTokenValid("not-a-valid-token"));
    }
}
