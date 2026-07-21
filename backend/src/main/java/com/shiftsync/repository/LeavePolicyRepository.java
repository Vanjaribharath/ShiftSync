package com.shiftsync.repository;
import com.shiftsync.entity.LeavePolicy;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface LeavePolicyRepository extends JpaRepository<LeavePolicy, UUID> {
    List<LeavePolicy> findByOrganizationIdAndIsActiveTrueOrderByNameAsc(UUID orgId);
    long countByOrganizationId(UUID orgId);
}
