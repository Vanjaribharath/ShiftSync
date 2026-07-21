package com.shiftsync.service.impl;
import com.shiftsync.dto.request.LoginRequest;
import com.shiftsync.dto.response.AuthResponse;
import com.shiftsync.entity.User;
import com.shiftsync.exception.BadRequestException;
import com.shiftsync.repository.UserRepository;
import com.shiftsync.security.JwtUtil;
import com.shiftsync.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.Instant;

@Service
@RequiredArgsConstructor
@Transactional
public class AuthServiceImpl implements AuthService {
    private final UserRepository userRepo;
    private final JwtUtil jwtUtil;
    private final PasswordEncoder passwordEncoder;

    @Override
    public AuthResponse login(LoginRequest req) {
        User user = userRepo.findByEmail(req.email())
            .orElseThrow(() -> new BadRequestException("Invalid email or password"));
        if (!user.isActive())
            throw new BadRequestException("Account is deactivated. Contact your manager.");
        if (user.getPasswordHash() == null ||
            !passwordEncoder.matches(req.password(), user.getPasswordHash()))
            throw new BadRequestException("Invalid email or password");

        user.setLastLogin(Instant.now());
        userRepo.save(user);

        String role = user.getRole() != null ? user.getRole().getSystemRole() : "EMPLOYEE";
        String token = jwtUtil.generateToken(user.getId(), user.getEmail(), role);
        return new AuthResponse(token, "Bearer", user.getId(), user.getEmail(),
            user.getFullName().trim(), role, user.getOrganization().getId(),
            user.getOrganization().isSetupComplete());
    }

    @Override
    public void forgotPassword(String email) {
        userRepo.findByEmail(email).ifPresent(user -> {
            // TODO: generate token, send email
        });
    }

    @Override
    public void resetPassword(String token, String newPassword) {
        User user = userRepo.findByResetToken(token)
            .orElseThrow(() -> new BadRequestException("Invalid or expired reset token"));
        if (user.getResetExpires() != null && user.getResetExpires().isBefore(Instant.now()))
            throw new BadRequestException("Reset token has expired");
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        user.setResetToken(null);
        user.setResetExpires(null);
        userRepo.save(user);
    }
}
