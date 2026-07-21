import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { AVATAR_COLORS } from '../../types'
import clsx from 'clsx'

const NAV = [
  { to: '/dashboard',   icon: '⊞',  label: 'Dashboard' },
  { to: '/team',        icon: '👥', label: 'Team' },
  { to: '/departments', icon: '🏢', label: 'Departments' },
  { to: '/roster',      icon: '📅', label: 'Roster' },
  { to: '/leaves',      icon: '🏖',  label: 'Leaves' },
  { to: '/settings',    icon: '⚙',  label: 'Settings' },
]

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, clearAuth, toggleTheme, toggleSidebar, sidebarCollapsed, theme } = useAuthStore()
  const location = useLocation()
  const navigate  = useNavigate()

  const initials = user?.fullName
    ? user.fullName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
    : 'U'
  const avatarColor = AVATAR_COLORS[0]

  const isDark = theme === 'dark'

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className={clsx(
        'flex-shrink-0 flex flex-col border-r transition-all duration-200 z-50',
        isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200',
        sidebarCollapsed ? 'w-14' : 'w-56'
      )}>
        {/* Logo */}
        <div className={clsx('flex items-center gap-2.5 h-14 px-3 border-b flex-shrink-0',
          isDark ? 'border-gray-800' : 'border-gray-200')}>
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center font-black text-sm text-white flex-shrink-0">S</div>
          {!sidebarCollapsed && (
            <div className="overflow-hidden">
              <div className={clsx('font-bold text-sm truncate', isDark ? 'text-gray-100' : 'text-gray-900')}>ShiftSync</div>
              <div className="text-xs text-gray-500 truncate">Enterprise</div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
          {NAV.map(item => {
            const active = location.pathname === item.to
            return (
              <Link key={item.to} to={item.to} className={clsx(
                'nav-item', active && 'active',
                sidebarCollapsed && 'justify-center px-0'
              )}>
                <span className="text-base flex-shrink-0">{item.icon}</span>
                {!sidebarCollapsed && <span className="truncate text-xs font-medium">{item.label}</span>}
              </Link>
            )
          })}
        </nav>

        {/* User footer */}
        <div className={clsx('p-2 border-t flex-shrink-0', isDark ? 'border-gray-800' : 'border-gray-200')}>
          <div className={clsx('flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors',
            isDark ? 'hover:bg-gray-800' : 'hover:bg-gray-100',
            sidebarCollapsed && 'justify-center'
          )}>
            <div className="avatar" style={{ background: avatarColor }}>{initials}</div>
            {!sidebarCollapsed && (
              <div className="min-w-0 flex-1">
                <div className={clsx('text-xs font-semibold truncate', isDark ? 'text-gray-100' : 'text-gray-900')}>{user?.fullName}</div>
                <div className="text-xs text-gray-500 truncate">{user?.role}</div>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Topbar */}
        <header className={clsx(
          'h-14 flex items-center gap-3 px-4 border-b flex-shrink-0 z-40',
          isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'
        )}>
          <button className="btn-icon" onClick={toggleSidebar}>☰</button>
          <div className="flex-1 min-w-0">
            <div className={clsx('font-semibold text-sm truncate', isDark ? 'text-gray-100' : 'text-gray-900')}>
              {NAV.find(n => n.to === location.pathname)?.label || 'ShiftSync'}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="btn-icon text-sm" onClick={toggleTheme} title="Toggle theme">
              {isDark ? '☀' : '🌙'}
            </button>
            <button className="btn-secondary btn-sm" onClick={() => { clearAuth(); navigate('/login') }}>
              Sign out
            </button>
          </div>
        </header>

        {/* Content */}
        <main className={clsx('flex-1 overflow-y-auto', isDark ? 'bg-gray-950' : 'bg-gray-50')}>
          <div className="p-6 animate-fade-in">{children}</div>
        </main>
      </div>
    </div>
  )
}
