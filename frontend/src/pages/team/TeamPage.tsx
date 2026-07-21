import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { usersApi } from '../../api/users'
import { orgApi } from '../../api/org'
import { UserData, RoleData, DepartmentData, TeamData, LEVEL_BADGE, AVATAR_COLORS } from '../../types'
import { useAuthStore } from '../../store/authStore'
import toast from 'react-hot-toast'
import clsx from 'clsx'

function AddMemberModal({ onClose, depts, teams, roles }: {
  onClose: () => void
  depts: DepartmentData[]
  teams: TeamData[]
  roles: RoleData[]
}) {
  const qc = useQueryClient()
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', phone: '',
    employeeCode: '', level: 'L1', departmentId: '',
    teamId: '', roleId: '', defaultShift: 'M', wfhEligible: true, joinDate: ''
  })

  const mutation = useMutation({
    mutationFn: () => usersApi.create({ ...form, wfhEligible: form.wfhEligible }),
    onSuccess: () => {
      toast.success('Team member added!')
      qc.invalidateQueries({ queryKey: ['users'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      onClose()
    },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Error adding member')
  })

  const filteredTeams = form.departmentId
    ? teams.filter(t => t.departmentId === form.departmentId)
    : teams

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto animate-fade-in">
        <h3 className="text-lg font-bold text-gray-100 mb-5">Add Team Member</h3>
        <div className="space-y-4">
          <div className="form-row">
            <div className="form-group">
              <label className="input-label">First Name *</label>
              <input className="input" placeholder="Rahul" value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="input-label">Last Name *</label>
              <input className="input" placeholder="Sharma" value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="input-label">Email *</label>
            <input className="input" type="email" placeholder="rahul@company.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="input-label">Employee Code</label>
              <input className="input" placeholder="EIS-1042" value={form.employeeCode} onChange={e => setForm({ ...form, employeeCode: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="input-label">Level</label>
              <select className="input" value={form.level} onChange={e => setForm({ ...form, level: e.target.value })}>
                {['L1','L2','L3','LEAD','MANAGER','DM'].map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="input-label">Department</label>
              <select className="input" value={form.departmentId} onChange={e => setForm({ ...form, departmentId: e.target.value, teamId: '' })}>
                <option value="">Select...</option>
                {depts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="input-label">Team</label>
              <select className="input" value={form.teamId} onChange={e => setForm({ ...form, teamId: e.target.value })}>
                <option value="">Select...</option>
                {filteredTeams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="input-label">Role</label>
              <select className="input" value={form.roleId} onChange={e => setForm({ ...form, roleId: e.target.value })}>
                <option value="">Select...</option>
                {roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="input-label">Default Shift</label>
              <select className="input" value={form.defaultShift} onChange={e => setForm({ ...form, defaultShift: e.target.value })}>
                <option value="M">Morning</option>
                <option value="G">General</option>
                <option value="E">Evening</option>
                <option value="N">Night</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="input-label">Phone</label>
              <input className="input" placeholder="+91 98765 43210" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="input-label">Join Date</label>
              <input className="input" type="date" value={form.joinDate} onChange={e => setForm({ ...form, joinDate: e.target.value })} />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" className="w-4 h-4 accent-blue-500" checked={form.wfhEligible} onChange={e => setForm({ ...form, wfhEligible: e.target.checked })} />
            <span className="text-gray-300">WFH Eligible</span>
          </label>
        </div>
        <div className="flex gap-3 mt-6">
          <button className="btn-secondary flex-1 justify-center" onClick={onClose}>Cancel</button>
          <button className="btn-primary flex-1 justify-center" onClick={() => mutation.mutate()} disabled={mutation.isPending || !form.firstName || !form.email}>
            {mutation.isPending ? 'Adding...' : 'Add Member'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function TeamPage() {
  const { theme } = useAuthStore()
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [levelFilter, setLevelFilter] = useState('')

  const { data: usersPage, isLoading } = useQuery({
    queryKey: ['users', search, levelFilter],
    queryFn: () => usersApi.list(0, 50, search || undefined),
    staleTime: 30000
  })

  const { data: depts = [] } = useQuery({ queryKey: ['departments'], queryFn: orgApi.listDepartments })
  const { data: teams = [] } = useQuery({ queryKey: ['teams'],       queryFn: orgApi.listTeams })
  const { data: roles = [] } = useQuery({ queryKey: ['roles'],       queryFn: orgApi.listRoles })

  const deactivateMut = useMutation({
    mutationFn: (id: string) => usersApi.deactivate(id),
    onSuccess: () => { toast.success('Member deactivated'); qc.invalidateQueries({ queryKey: ['users'] }) }
  })

  const reactivateMut = useMutation({
    mutationFn: (id: string) => usersApi.reactivate(id),
    onSuccess: () => { toast.success('Member reactivated'); qc.invalidateQueries({ queryKey: ['users'] }) }
  })

  const users: UserData[] = usersPage?.content || []
  const filteredUsers = levelFilter ? users.filter(u => u.level === levelFilter) : users

  const getInitials = (u: UserData) =>
    `${u.firstName?.[0] || ''}${u.lastName?.[0] || ''}`.toUpperCase()

  const getAvatarColor = (u: UserData) => {
    const idx = u.email.charCodeAt(0) % AVATAR_COLORS.length
    return AVATAR_COLORS[idx]
  }

  return (
    <div>
      {showAdd && (
        <AddMemberModal
          onClose={() => setShowAdd(false)}
          depts={depts} teams={teams} roles={roles}
        />
      )}

      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-lg font-bold text-gray-100">Team Directory</h1>
          <p className="text-sm text-gray-500">{usersPage?.totalElements ?? 0} total members</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <input
            className="input w-52 text-sm"
            placeholder="Search name, email, code..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select className="input w-36 text-sm" value={levelFilter} onChange={e => setLevelFilter(e.target.value)}>
            <option value="">All Levels</option>
            {['L1','L2','L3','LEAD','MANAGER','DM'].map(l => <option key={l} value={l}>{l}</option>)}
          </select>
          <button className="btn-primary btn-sm" onClick={() => setShowAdd(true)}>+ Add Member</button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-7 h-7 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="empty">
          <div className="text-4xl mb-3">👥</div>
          <h3 className="font-bold text-gray-300 mb-2">No team members yet</h3>
          <p className="text-sm text-gray-500 mb-4">Add your first team member to get started.</p>
          <button className="btn-primary" onClick={() => setShowAdd(true)}>+ Add First Member</button>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-table">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>ID</th>
                  <th>Level</th>
                  <th>Department</th>
                  <th>Team</th>
                  <th>Shift</th>
                  <th>WFH</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map(u => (
                  <tr key={u.id}>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <div className="avatar text-xs" style={{ background: getAvatarColor(u) }}>
                          {getInitials(u)}
                        </div>
                        <div>
                          <div className="font-semibold text-gray-200 text-sm">{u.firstName} {u.lastName}</div>
                          <div className="text-xs text-gray-500">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className="font-mono text-xs text-gray-500">{u.employeeCode || '—'}</span></td>
                    <td><span className={clsx('badge', LEVEL_BADGE[u.level || ''] || 'badge-gray')}>{u.level || '—'}</span></td>
                    <td><span className="text-xs text-gray-400">{u.departmentName || '—'}</span></td>
                    <td><span className="text-xs text-gray-400">{u.teamName || '—'}</span></td>
                    <td><span className="text-xs text-gray-400">{u.defaultShift || '—'}</span></td>
                    <td><span className={u.wfhEligible ? 'badge-green badge' : 'badge-gray badge'}>{u.wfhEligible ? 'Yes' : 'No'}</span></td>
                    <td><span className={u.isActive ? 'badge-green badge' : 'badge-red badge'}>{u.isActive ? 'Active' : 'Inactive'}</span></td>
                    <td>
                      <div className="flex gap-2">
                        {u.isActive ? (
                          <button className="btn-danger btn-xs" onClick={() => deactivateMut.mutate(u.id)}>Deactivate</button>
                        ) : (
                          <button className="btn-success btn-xs" onClick={() => reactivateMut.mutate(u.id)}>Reactivate</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
