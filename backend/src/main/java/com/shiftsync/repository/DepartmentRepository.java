package com.shiftsync.repository;
import com.shiftsync.entity.Department;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface DepartmentRepository extends JpaRepository<Department, UUID> {
    List<Department> findByOrganizationIdAndIsArchivedFalseOrderByNameAsc(UUID orgId);
    long countByOrganizationId(UUID orgId);
}
