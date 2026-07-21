package com.shiftsync.repository;
import com.shiftsync.entity.User;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;
import java.util.*;
public interface UserRepository extends JpaRepository<User, UUID> {
    Optional<User> findByEmail(String email);
    Optional<User> findByInviteToken(String token);
    Optional<User> findByResetToken(String token);
    List<User>  findByOrganizationIdAndIsActiveTrue(UUID orgId);
    Page<User>  findByOrganizationIdAndIsActiveTrue(UUID orgId, Pageable p);
    List<User>  findByTeamIdAndIsActiveTrue(UUID teamId);
    long countByOrganizationIdAndIsActiveTrue(UUID orgId);
    @Query("SELECT u FROM User u WHERE u.organization.id=:orgId AND u.isActive=true AND (LOWER(u.firstName) LIKE LOWER(CONCAT('%',:q,'%')) OR LOWER(u.lastName) LIKE LOWER(CONCAT('%',:q,'%')) OR LOWER(u.email) LIKE LOWER(CONCAT('%',:q,'%')) OR LOWER(COALESCE(u.employeeCode,'')) LIKE LOWER(CONCAT('%',:q,'%')))")
    Page<User> search(UUID orgId, String q, Pageable p);
}
