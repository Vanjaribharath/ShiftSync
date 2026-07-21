package com.shiftsync.service;
import com.shiftsync.dto.request.*;
import com.shiftsync.dto.response.*;
import com.shiftsync.entity.*;
public interface SetupService {
    SetupStatusResponse getStatus();
    AuthResponse initializeOrganization(SetupOrgRequest request);
    DepartmentResponse createDepartment(CreateDepartmentRequest request);
    TeamResponse createTeam(CreateTeamRequest request);
    ShiftTemplateResponse createShiftTemplate(CreateShiftTemplateRequest request);
    LeavePolicyResponse createLeavePolicy(CreateLeavePolicyRequest request);
    SetupStatusResponse completeSetup();
}
