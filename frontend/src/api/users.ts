import api from './client'

export const usersApi = {
  list: (page = 0, size = 20, search?: string) =>
    api.get('/api/users', { params: { page, size, search } }).then(r => r.data),

  getOne: (id: string) => api.get(`/api/users/${id}`).then(r => r.data),

  create: (data: {
    firstName: string; lastName: string; email: string;
    phone?: string; employeeCode?: string; level?: string;
    departmentId?: string; teamId?: string; roleId?: string; managerId?: string;
    defaultShift?: string; wfhEligible: boolean; joinDate?: string
  }) => api.post('/api/users', data).then(r => r.data),

  update: (id: string, data: any) =>
    api.put(`/api/users/${id}`, data).then(r => r.data),

  deactivate: (id: string) =>
    api.put(`/api/users/${id}/deactivate`).then(r => r.data),

  reactivate: (id: string) =>
    api.put(`/api/users/${id}/reactivate`).then(r => r.data)
}
