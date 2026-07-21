package com.shiftsync.service;
import com.shiftsync.dto.request.LoginRequest;
import com.shiftsync.dto.response.AuthResponse;
public interface AuthService {
    AuthResponse login(LoginRequest request);
    void forgotPassword(String email);
    void resetPassword(String token, String newPassword);
}
