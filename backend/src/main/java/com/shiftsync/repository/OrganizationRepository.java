package com.shiftsync.repository;
import com.shiftsync.entity.Organization;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;
public interface OrganizationRepository extends JpaRepository<Organization, UUID> {
    Optional<Organization> findFirstByIsActiveTrue();
    boolean existsByIsActiveTrue();
}
