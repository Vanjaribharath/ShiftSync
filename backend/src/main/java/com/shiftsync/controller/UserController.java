package com.shiftsync.controller;
import com.shiftsync.dto.request.*;
import com.shiftsync.dto.response.UserResponse;
import com.shiftsync.repository.UserRepository;
import com.shiftsync.security.JwtUtil;
import com.shiftsync.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.UUID;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Tag(name = "Users", description = "Employee and user management")
@SecurityRequirement(name = "bearerAuth")
public class UserController {
    private final UserService userService;
    private final UserRepository userRepo;
    private final JwtUtil jwtUtil;

    private UUID getOrgId(HttpServletRequest req) {
        String token = req.getHeader("Authorization").substring(7);
        UUID userId = jwtUtil.extractUserId(token);
        return userRepo.findById(userId).orElseThrow().getOrganization().getId();
    }

    @GetMapping
    @Operation(summary = "List users with pagination and optional search")
    public ResponseEntity<Page<UserResponse>> list(
            HttpServletRequest req,
            @RequestParam(defaultValue="0")  int page,
            @RequestParam(defaultValue="20") int size,
            @RequestParam(required=false)    String search) {
        return ResponseEntity.ok(userService.listUsers(getOrgId(req), page, size, search));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get single user by ID")
    public ResponseEntity<UserResponse> getOne(@PathVariable UUID id) {
        return ResponseEntity.ok(userService.getUser(id));
    }

    @PostMapping
    @Operation(summary = "Create a new team member")
    public ResponseEntity<UserResponse> create(
            HttpServletRequest req,
            @Valid @RequestBody CreateUserRequest body) {
        return ResponseEntity.ok(userService.createUser(getOrgId(req), body));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update user details")
    public ResponseEntity<UserResponse> update(
            @PathVariable UUID id,
            @RequestBody UpdateUserRequest body) {
        return ResponseEntity.ok(userService.updateUser(id, body));
    }

    @PutMapping("/{id}/deactivate")
    @Operation(summary = "Deactivate a user account")
    public ResponseEntity<Void> deactivate(@PathVariable UUID id) {
        userService.deactivateUser(id);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}/reactivate")
    @Operation(summary = "Reactivate a user account")
    public ResponseEntity<Void> reactivate(@PathVariable UUID id) {
        userService.reactivateUser(id);
        return ResponseEntity.ok().build();
    }
}
