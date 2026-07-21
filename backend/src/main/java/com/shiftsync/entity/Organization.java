package com.shiftsync.entity;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UuidGenerator;
import java.time.Instant;
import java.util.UUID;
@Entity @Table(name="organizations")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Organization {
    @Id @UuidGenerator UUID id;
    @Column(nullable=false,length=200) String name;
    String logoUrl;
    @Column(nullable=false,length=100) String timezone;
    @Column(nullable=false,length=100) String country;
    @Column(nullable=false,length=10)  String currency;
    @Column(nullable=false,length=100) String workingDays;
    @Column(nullable=false,length=50)  String weekendPolicy;
    @Column(nullable=false) boolean setupComplete;
    @Column(nullable=false) boolean isActive;
    @Column(nullable=false,updatable=false) Instant createdAt;
    @Column(nullable=false) Instant updatedAt;
    @PrePersist void onCreate() { createdAt=updatedAt=Instant.now(); isActive=true; }
    @PreUpdate  void onUpdate() { updatedAt=Instant.now(); }
}
