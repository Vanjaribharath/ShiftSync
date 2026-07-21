import api from './client'

export const orgApi = {
  // Departments
  listDepartments: () => api.get('/api/org/departments').then(r => r.data),
  createDepartment: (data: any) => api.post('/api/org/departments', data).then(r => r.data),
  archiveDepartment: (id: string) => api.put(`/api/org/departments/${id}/archive`).then(r => r.data),
  deleteDepartment: (id: string) => api.delete(`/api/org/departments/${id}`).then(r => r.data),

  // Teams
  listTeams: () => api.get('/api/org/teams').then(r => r.data),
  createTeam: (data: any) => api.post('/api/org/teams', data).then(r => r.data),
  deleteTeam: (id: string) => api.delete(`/api/org/teams/${id}`).then(r => r.data),

  // Roles
  listRoles: () => api.get('/api/org/roles').then(r => r.data),

  // Shift Templates
  listShiftTemplates: () => api.get('/api/org/shift-templates').then(r => r.data),
  createShiftTemplate: (data: any) => api.post('/api/org/shift-templates', data).then(r => r.data),
  deleteShiftTemplate: (id: string) => api.delete(`/api/org/shift-templates/${id}`).then(r => r.data),

  // Leave Policies
  listLeavePolicies: () => api.get('/api/org/leave-policies').then(r => r.data),
  createLeavePolicy: (data: any) => api.post('/api/org/leave-policies', data).then(r => r.data)
}
