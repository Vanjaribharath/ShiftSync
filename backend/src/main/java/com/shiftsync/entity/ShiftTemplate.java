package com.shiftsync.entity;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UuidGenerator;
import java.time.Instant;
import java.time.LocalTime;
import java.util.UUID;
@Entity @Table(name="shift_templates")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ShiftTemplate {
    @Id @UuidGenerator UUID id;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="org_id",nullable=false) Organization organization;
    @Column(nullable=false,length=100) String name;
    @Column(nullable=false,length=10)  String code;
    @Column(nullable=false) LocalTime startTime;
    @Column(nullable=false) LocalTime endTime;
    @Column(nullable=false,length=30)  String color;
    @Column(nullable=false) boolean isOvernight;
    @Column(nullable=false) boolean isActive;
    @Column(nullable=false,updatable=false) Instant createdAt;
    @PrePersist void onCreate() { createdAt=Instant.now(); isActive=true; if(color==null) color="#3b82f6"; }
}
