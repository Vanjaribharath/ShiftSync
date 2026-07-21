package com.shiftsync.dto.response;
public record DashboardResponse(
    long totalEmployees,
    long activeDepartments,
    long activeTeams,
    long pendingLeaves,
    long openViolations,
    boolean setupComplete,
    String orgName
) {}
