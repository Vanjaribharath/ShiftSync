package com.shiftsync.repository;
import com.shiftsync.entity.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface RoleRepository extends JpaRepository<Role, UUID> {
    List<Role> findByOrganizationIdOrderByNameAsc(UUID orgId);
    Optional<Role> findByOrganizationIdAndSystemRole(UUID orgId, String systemRole);
}
