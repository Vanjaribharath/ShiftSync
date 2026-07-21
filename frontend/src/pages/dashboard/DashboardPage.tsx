import { useQuery } from '@tanstack/react-query'
import { dashboardApi } from '../../api/dashboard'
import { useAuthStore } from '../../store/authStore'
import { DashboardData } from '../../types'
import clsx from 'clsx'

function StatCard({ title, value, color, icon, sub, trend }: {
  title: string; value: number | string; color: string; icon: string; sub?: string; trend?: string
}) {
  return (
    <div className="stat-card">
      <div className="flex items-start justify-between mb-3">
        <div className="stat-label">{title}</div>
        <span className="text-xl">{icon}</span>
      </div>
      <div className={`stat-value ${color}`}>{value}</div>
      {sub   && <div className="text-xs text-gray-500 mt-1.5">{sub}</div>}
      {trend && <div className="text-xs text-emerald-400 mt-1 font-medium">{trend}</div>}
    </div>
  )
}

function EmptyDashboard({ orgName }: { orgName?: string }) {
  return (
    <div className="empty mt-8">
      <div className="text-5xl mb-4">📊</div>
      <h3 className="text-lg font-bold text-gray-300 mb-2">Welcome to {orgName || 'ShiftSync'}!</h3>
      <p className="text-sm text-gray-500 max-w-sm mb-6">
        Your dashboard will populate automatically as you add employees, create rosters, and manage leaves.
      </p>
      <div className="flex gap-3 justify-center flex-wrap">
        <a href="/team" className="btn-primary">👥 Add Employees</a>
        <a href="/departments" className="btn-secondary">🏢 View Departments</a>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { user } = useAuthStore()
  const { data, isLoading, error } = useQuery<DashboardData>({
    queryKey: ['dashboard'],
    queryFn: dashboardApi.get,
    refetchInterval: 60000
  })

  if (isLoading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (error) return (
    <div className="alert-err rounded-xl p-4">
      Failed to load dashboard. Please refresh.
    </div>
  )

  const firstName = user?.fullName?.split(' ')[0] || 'there'
  const isEmpty   = !data || data.totalEmployees === 0

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-black text-gray-100 tracking-tight">
          Good morning, {firstName} 👋
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          {data?.orgName || 'ShiftSync'} · {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      {isEmpty ? (
        <EmptyDashboard orgName={data?.orgName} />
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatCard title="Total Employees" value={data!.totalEmployees} color="text-blue-400"    icon="👥" sub="Active members"    trend="↑ Growing" />
            <StatCard title="Departments"     value={data!.activeDepartments} color="text-purple-400" icon="🏢" sub="Active"           />
            <StatCard title="Teams"           value={data!.activeTeams}       color="text-cyan-400"   icon="🤝" sub="Active teams"     />
            <StatCard title="Pending Leaves"  value={data!.pendingLeaves}     color="text-amber-400"  icon="📅" sub="Needs approval"   />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div className="card">
              <div className="text-sm font-bold text-gray-300 mb-4">Quick Actions</div>
              <div className="flex flex-wrap gap-2">
                <a href="/team"        className="btn-secondary btn-sm">👥 Manage Team</a>
                <a href="/roster"      className="btn-secondary btn-sm">📅 Roster</a>
                <a href="/leaves"      className="btn-secondary btn-sm">🏖 Leaves</a>
                <a href="/departments" className="btn-secondary btn-sm">🏢 Departments</a>
                <a href="/settings"    className="btn-secondary btn-sm">⚙ Settings</a>
              </div>
            </div>

            <div className="card">
              <div className="text-sm font-bold text-gray-300 mb-4">Getting Started</div>
              <div className="space-y-2">
                {[
                  { done: data!.activeDepartments > 0, text: 'Create departments' },
                  { done: data!.activeTeams > 0,       text: 'Create teams' },
                  { done: data!.totalEmployees > 1,    text: 'Add team members' },
                  { done: false,                       text: 'Create your first roster' },
                  { done: false,                       text: 'Set up leave policies' }
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <span className={item.done ? 'text-emerald-400' : 'text-gray-600'}>
                      {item.done ? '✓' : '○'}
                    </span>
                    <span className={item.done ? 'text-gray-400 line-through' : 'text-gray-300'}>
                      {item.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
