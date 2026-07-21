package com.shiftsync.entity;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UuidGenerator;
import java.time.Instant;
import java.util.UUID;
@Entity @Table(name="leave_policies")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class LeavePolicy {
    @Id @UuidGenerator UUID id;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="org_id",nullable=false) Organization organization;
    @Column(nullable=false,length=100) String name;
    @Column(nullable=false,length=30)  String code;
    @Column(nullable=false) int daysPerYear;
    @Column(nullable=false) boolean carryForward;
    Integer maxCarry;
    @Column(nullable=false) boolean requiresDoc;
    @Column(nullable=false) boolean isActive;
    @Column(nullable=false,updatable=false) Instant createdAt;
    @PrePersist void onCreate() { createdAt=Instant.now(); isActive=true; }
}
