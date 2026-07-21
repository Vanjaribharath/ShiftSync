package com.shiftsync.dto.response;
public record SetupStatusResponse(
    boolean setupComplete,
    boolean hasOrganization,
    long departmentCount,
    long teamCount,
    long userCount,
    long shiftTemplateCount,
    long leavePolicyCount,
    String orgName,
    String timezone
) {}
