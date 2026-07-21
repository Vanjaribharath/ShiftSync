import api from './client'

export const authApi = {
  login: (email: string, password: string) =>
    api.post('/api/auth/login', { email, password }).then(r => r.data),

  forgotPassword: (email: string) =>
    api.post('/api/auth/forgot-password', { email }).then(r => r.data),

  resetPassword: (token: string, password: string) =>
    api.post('/api/auth/reset-password', { token, password }).then(r => r.data)
}
