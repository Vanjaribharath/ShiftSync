import api from './client'

export const setupApi = {
  getStatus: () => api.get('/api/setup/status').then(r => r.data),

  initialize: (data: {
    name: string; timezone: string; country: string; currency: string;
    workingDays?: string; weekendPolicy?: string;
    adminFirstName: string; adminLastName: string;
    adminEmail: string; adminPassword: string
  }) => api.post('/api/setup/initialize', data).then(r => r.data),

  createDepartment: (data: { name: string; code?: string; description?: string }) =>
    api.post('/api/setup/departments', data).then(r => r.data),

  createTeam: (data: { name: string; description?: string; departmentId: string }) =>
    api.post('/api/setup/teams', data).then(r => r.data),

  createShiftTemplate: (data: {
    name: string; code: string; startTime: string; endTime: string;
    color?: string; isOvernight: boolean
  }) => api.post('/api/setup/shift-templates', data).then(r => r.data),

  createLeavePolicy: (data: {
    name: string; code: string; daysPerYear: number;
    carryForward: boolean; maxCarry?: number; requiresDoc: boolean
  }) => api.post('/api/setup/leave-policies', data).then(r => r.data),

  complete: () => api.post('/api/setup/complete').then(r => r.data)
}
