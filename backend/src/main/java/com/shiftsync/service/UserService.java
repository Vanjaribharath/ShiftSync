package com.shiftsync.service;
import com.shiftsync.dto.request.*;
import com.shiftsync.dto.response.UserResponse;
import org.springframework.data.domain.Page;
import java.util.UUID;
public interface UserService {
    Page<UserResponse> listUsers(UUID orgId, int page, int size, String search);
    UserResponse getUser(UUID id);
    UserResponse createUser(UUID orgId, CreateUserRequest req);
    UserResponse updateUser(UUID id, UpdateUserRequest req);
    void deactivateUser(UUID id);
    void reactivateUser(UUID id);
}
