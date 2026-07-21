package com.shiftsync.repository;
import com.shiftsync.entity.Team;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface TeamRepository extends JpaRepository<Team, UUID> {
    List<Team> findByDepartmentIdAndIsArchivedFalseOrderByNameAsc(UUID deptId);
    List<Team> findByDepartmentOrganizationIdAndIsArchivedFalse(UUID orgId);
    long countByDepartmentOrganizationId(UUID orgId);
}
