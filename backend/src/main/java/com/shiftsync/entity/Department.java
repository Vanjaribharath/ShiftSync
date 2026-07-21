package com.shiftsync.entity;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UuidGenerator;
import java.time.Instant;
import java.util.UUID;
@Entity @Table(name="departments")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Department {
    @Id @UuidGenerator UUID id;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="org_id",nullable=false) Organization organization;
    @Column(nullable=false,length=200) String name;
    String code; String description;
    @Column(nullable=false) boolean isArchived;
    @Column(nullable=false,updatable=false) Instant createdAt;
    @Column(nullable=false) Instant updatedAt;
    @PrePersist void onCreate() { createdAt=updatedAt=Instant.now(); }
    @PreUpdate  void onUpdate() { updatedAt=Instant.now(); }
}
