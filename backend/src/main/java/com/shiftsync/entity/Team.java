package com.shiftsync.entity;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UuidGenerator;
import java.time.Instant;
import java.util.UUID;
@Entity @Table(name="teams")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Team {
    @Id @UuidGenerator UUID id;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="dept_id",nullable=false) Department department;
    @Column(nullable=false,length=200) String name;
    String description;
    @Column(nullable=false) boolean isArchived;
    @Column(nullable=false,updatable=false) Instant createdAt;
    @Column(nullable=false) Instant updatedAt;
    @PrePersist void onCreate() { createdAt=updatedAt=Instant.now(); }
    @PreUpdate  void onUpdate() { updatedAt=Instant.now(); }
}
