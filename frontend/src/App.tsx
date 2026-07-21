import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import { useQuery } from '@tanstack/react-query'
import { setupApi } from './api/setup'

import AppLayout      from './components/layout/AppLayout'
import LoginPage      from './pages/auth/LoginPage'
import SetupWizard    from './pages/setup/SetupWizard'
import DashboardPage  from './pages/dashboard/DashboardPage'
import TeamPage       from './pages/team/TeamPage'
import DepartmentsPage from './pages/team/DepartmentsPage'
import LeavesPage     from './pages/leaves/LeavesPage'
import SettingsPage   from './pages/settings/SettingsPage'
import RosterPage     from './pages/roster/RosterPage'

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { token } = useAuthStore()
  return token ? <>{children}</> : <Navigate to="/login" replace />
}

function SetupGuard({ children }: { children: React.ReactNode }) {
  const { token, user, setAuth } = useAuthStore()
  const { data: status, isLoading } = useQuery({
    queryKey: ['setup-status'],
    queryFn: setupApi.getStatus,
    enabled: !!token,
    staleTime: 60000
  })

  if (!token) return <Navigate to="/login" replace />
  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950">
      <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )
  if (status && !status.setupComplete) return <Navigate to="/setup" replace />
  return <>{children}</>
}

export default function App() {
  const { theme } = useAuthStore()

  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light')
  }, [theme])

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/setup" element={<SetupWizard />} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      <Route path="/dashboard" element={
        <SetupGuard><AppLayout><DashboardPage /></AppLayout></SetupGuard>
      } />
      <Route path="/team" element={
        <SetupGuard><AppLayout><TeamPage /></AppLayout></SetupGuard>
      } />
      <Route path="/departments" element={
        <SetupGuard><AppLayout><DepartmentsPage /></AppLayout></SetupGuard>
      } />
      <Route path="/leaves" element={
        <SetupGuard><AppLayout><LeavesPage /></AppLayout></SetupGuard>
      } />
      <Route path="/roster" element={
        <SetupGuard><AppLayout><RosterPage /></AppLayout></SetupGuard>
      } />
      <Route path="/settings" element={
        <SetupGuard><AppLayout><SettingsPage /></AppLayout></SetupGuard>
      } />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
