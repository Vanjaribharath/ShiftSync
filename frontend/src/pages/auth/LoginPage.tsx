import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { authApi } from '../../api/auth'
import { setupApi } from '../../api/setup'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading]   = useState(false)
  const { setAuth, theme }       = useAuthStore()
  const navigate                 = useNavigate()
  const isDark = theme === 'dark'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) { toast.error('Email and password required'); return }
    setLoading(true)
    try {
      const data = await authApi.login(email, password)
      setAuth(data.token, {
        userId: data.userId, email: data.email, fullName: data.fullName,
        role: data.role, orgId: data.orgId, setupComplete: data.setupComplete
      })
      toast.success(`Welcome back, ${data.fullName.split(' ')[0]}!`)
      navigate(data.setupComplete ? '/dashboard' : '/setup')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 ${isDark ? 'bg-gray-950' : 'bg-gray-50'}`}>
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-black text-xl mx-auto mb-4">S</div>
          <h1 className={`text-2xl font-black tracking-tight ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>ShiftSync</h1>
          <p className="text-sm text-gray-500 mt-1">Enterprise Workforce Management</p>
        </div>

        <div className={`rounded-2xl border p-8 ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200 shadow-sm'}`}>
          <h2 className={`text-lg font-bold mb-6 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>Sign in to your account</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="form-group">
              <label className="input-label">Email address</label>
              <input className="input" type="email" placeholder="you@company.com"
                value={email} onChange={e => setEmail(e.target.value)} required autoFocus />
            </div>
            <div className="form-group">
              <label className="input-label">Password</label>
              <input className="input" type="password" placeholder="••••••••"
                value={password} onChange={e => setPassword(e.target.value)} required />
            </div>
            <button type="submit" className="btn-primary w-full justify-center py-2.5 mt-2" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
          <p className="text-center text-xs text-gray-500 mt-4">
            First time?{' '}
            <Link to="/setup" className="text-blue-400 hover:text-blue-300">Run Setup Wizard</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
