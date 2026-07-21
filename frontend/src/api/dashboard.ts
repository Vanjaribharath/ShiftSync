import api from './client'
export const dashboardApi = {
  get: () => api.get('/api/dashboard').then(r => r.data)
}
