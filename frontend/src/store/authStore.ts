import { create } from 'zustand'
import { AuthUser } from '../types'

interface AuthState {
  token: string | null
  user: AuthUser | null
  theme: 'dark' | 'light'
  sidebarCollapsed: boolean
  setAuth: (token: string, user: AuthUser) => void
  clearAuth: () => void
  toggleTheme: () => void
  toggleSidebar: () => void
}

const savedUser  = localStorage.getItem('ss_user')
const savedTheme = (localStorage.getItem('ss_theme') as 'dark' | 'light') || 'dark'

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem('ss_token'),
  user:  savedUser ? JSON.parse(savedUser) : null,
  theme: savedTheme,
  sidebarCollapsed: false,

  setAuth: (token, user) => {
    localStorage.setItem('ss_token', token)
    localStorage.setItem('ss_user', JSON.stringify(user))
    set({ token, user })
  },

  clearAuth: () => {
    localStorage.removeItem('ss_token')
    localStorage.removeItem('ss_user')
    set({ token: null, user: null })
  },

  toggleTheme: () => set(s => {
    const next = s.theme === 'dark' ? 'light' : 'dark'
    localStorage.setItem('ss_theme', next)
    document.documentElement.classList.toggle('light', next === 'light')
    return { theme: next }
  }),

  toggleSidebar: () => set(s => ({ sidebarCollapsed: !s.sidebarCollapsed }))
}))
