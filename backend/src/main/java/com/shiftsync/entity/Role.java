package com.shiftsync.entity;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UuidGenerator;
import java.time.Instant;
import java.util.UUID;
@Entity @Table(name="roles")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Role {
    @Id @UuidGenerator UUID id;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="org_id",nullable=false) Organization organization;
    @Column(nullable=false,length=100) String name;
    @Column(nullable=false,length=50)  String systemRole;
    @Column(columnDefinition="jsonb")  String permissions;
    @Column(nullable=false) boolean isCustom;
    @Column(nullable=false,updatable=false) Instant createdAt;
    @PrePersist void onCreate() {
        createdAt=Instant.now();
        if(systemRole==null) systemRole="EMPLOYEE";
        if(permissions==null) permissions="[]";
    }
}
