package com.shiftsync.repository;
import com.shiftsync.entity.ShiftTemplate;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface ShiftTemplateRepository extends JpaRepository<ShiftTemplate, UUID> {
    List<ShiftTemplate> findByOrganizationIdAndIsActiveTrueOrderByNameAsc(UUID orgId);
    long countByOrganizationId(UUID orgId);
}
