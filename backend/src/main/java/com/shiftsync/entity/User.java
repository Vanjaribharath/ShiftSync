package com.shiftsync.entity;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UuidGenerator;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;
@Entity @Table(name="users")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class User {
    @Id @UuidGenerator UUID id;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="org_id",nullable=false) Organization organization;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="dept_id") Department department;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="team_id") Team team;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="role_id") Role role;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="manager_id") User manager;
    String employeeCode;
    @Column(nullable=false,length=100) String firstName;
    @Column(nullable=false,length=100) String lastName;
    @Column(nullable=false,unique=true,length=255) String email;
    @Column(length=500) String passwordHash;
    String phone; String photoUrl;
    @Column(length=50) String level;
    String defaultShift;
    @Column(nullable=false) boolean wfhEligible;
    LocalDate joinDate;
    @Column(nullable=false) boolean isActive;
    @Column(nullable=false) boolean isVerified;
    String inviteToken; Instant inviteExpires;
    String resetToken;  Instant resetExpires;
    Instant lastLogin;
    @Column(nullable=false,updatable=false) Instant createdAt;
    @Column(nullable=false) Instant updatedAt;
    @PrePersist void onCreate() { createdAt=updatedAt=Instant.now(); isActive=true; wfhEligible=true; }
    @PreUpdate  void onUpdate() { updatedAt=Instant.now(); }
    public String getFullName() { return (firstName==null?"":firstName)+" "+(lastName==null?"":lastName); }
}
