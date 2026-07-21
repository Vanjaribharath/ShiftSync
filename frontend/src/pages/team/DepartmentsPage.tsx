import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { orgApi } from '../../api/org'
import { DepartmentData, TeamData } from '../../types'
import toast from 'react-hot-toast'

function AddDeptModal({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient()
  const [form, setForm] = useState({ name: '', code: '', description: '' })
  const mutation = useMutation({
    mutationFn: () => orgApi.createDepartment(form),
    onSuccess: () => { toast.success('Department created'); qc.invalidateQueries({ queryKey: ['departments'] }); onClose() },
    onError: () => toast.error('Error creating department')
  })
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 w-full max-w-sm animate-fade-in">
        <h3 className="text-lg font-bold text-gray-100 mb-5">Add Department</h3>
        <div className="space-y-4">
          <div className="form-group">
            <label className="input-label">Name *</label>
            <input className="input" placeholder="e.g. EIS, DevOps" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} autoFocus />
          </div>
          <div className="form-group">
            <label className="input-label">Code</label>
            <input className="input" placeholder="EIS" value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="input-label">Description</label>
            <textarea className="input" rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <button className="btn-secondary flex-1 justify-center" onClick={onClose}>Cancel</button>
          <button className="btn-primary flex-1 justify-center" onClick={() => mutation.mutate()} disabled={!form.name || mutation.isPending}>
            {mutation.isPending ? 'Adding...' : 'Add Department'}
          </button>
        </div>
      </div>
    </div>
  )
}

function AddTeamModal({ onClose, depts, preselectedDept }: { onClose: () => void; depts: DepartmentData[]; preselectedDept?: string }) {
  const qc = useQueryClient()
  const [form, setForm] = useState({ name: '', description: '', departmentId: preselectedDept || '' })
  const mutation = useMutation({
    mutationFn: () => orgApi.createTeam(form),
    onSuccess: () => { toast.success('Team created'); qc.invalidateQueries({ queryKey: ['teams'] }); onClose() },
    onError: () => toast.error('Error creating team')
  })
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 w-full max-w-sm animate-fade-in">
        <h3 className="text-lg font-bold text-gray-100 mb-5">Add Team</h3>
        <div className="space-y-4">
          <div className="form-group">
            <label className="input-label">Team Name *</label>
            <input className="input" placeholder="e.g. L1 Support" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} autoFocus />
          </div>
          <div className="form-group">
            <label className="input-label">Department *</label>
            <select className="input" value={form.departmentId} onChange={e => setForm({ ...form, departmentId: e.target.value })}>
              <option value="">Select...</option>
              {depts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="input-label">Description</label>
            <textarea className="input" rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <button className="btn-secondary flex-1 justify-center" onClick={onClose}>Cancel</button>
          <button className="btn-primary flex-1 justify-center" onClick={() => mutation.mutate()} disabled={!form.name || !form.departmentId || mutation.isPending}>
            {mutation.isPending ? 'Adding...' : 'Add Team'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function DepartmentsPage() {
  const qc = useQueryClient()
  const [showAddDept, setShowAddDept] = useState(false)
  const [showAddTeam, setShowAddTeam] = useState<string | null>(null)

  const { data: depts = [], isLoading } = useQuery<DepartmentData[]>({ queryKey: ['departments'], queryFn: orgApi.listDepartments })
  const { data: teams = [] } = useQuery<TeamData[]>({ queryKey: ['teams'], queryFn: orgApi.listTeams })

  const archiveMut = useMutation({
    mutationFn: (id: string) => orgApi.archiveDepartment(id),
    onSuccess: () => { toast.success('Department archived'); qc.invalidateQueries({ queryKey: ['departments'] }) }
  })

  const deleteTeamMut = useMutation({
    mutationFn: (id: string) => orgApi.deleteTeam(id),
    onSuccess: () => { toast.success('Team deleted'); qc.invalidateQueries({ queryKey: ['teams'] }) }
  })

  if (isLoading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div>
      {showAddDept && <AddDeptModal onClose={() => setShowAddDept(false)} />}
      {showAddTeam !== null && (
        <AddTeamModal onClose={() => setShowAddTeam(null)} depts={depts} preselectedDept={showAddTeam || undefined} />
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-lg font-bold text-gray-100">Departments & Teams</h1>
          <p className="text-sm text-gray-500">Organizational structure</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-secondary btn-sm" onClick={() => setShowAddTeam('')}>+ Add Team</button>
          <button className="btn-primary btn-sm" onClick={() => setShowAddDept(true)}>+ Add Department</button>
        </div>
      </div>

      {depts.length === 0 ? (
        <div className="empty">
          <div className="text-4xl mb-3">🏢</div>
          <h3 className="font-bold text-gray-300 mb-2">No departments yet</h3>
          <p className="text-sm text-gray-500 mb-4">Create your first department to organize your teams.</p>
          <button className="btn-primary" onClick={() => setShowAddDept(true)}>+ Add Department</button>
        </div>
      ) : (
        <div className="space-y-4">
          {depts.map(dept => {
            const deptTeams = teams.filter(t => t.departmentId === dept.id)
            return (
              <div key={dept.id} className="card">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="font-bold text-gray-100 flex items-center gap-2">
                      {dept.name}
                      {dept.code && <span className="text-xs font-normal text-gray-500">{dept.code}</span>}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">
                      {dept.description || 'No description'} · {deptTeams.length} team{deptTeams.length !== 1 ? 's' : ''}
                    </div>
                  </div>
                  <button className="btn-danger btn-xs" onClick={() => archiveMut.mutate(dept.id)}>Archive</button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {deptTeams.map(team => (
                    <div key={team.id} className="card-sm">
                      <div className="font-semibold text-sm text-gray-200 mb-1">{team.name}</div>
                      <div className="text-xs text-gray-500 mb-3 line-clamp-2">{team.description || 'No description'}</div>
                      <button className="btn-danger btn-xs" onClick={() => deleteTeamMut.mutate(team.id)}>Delete</button>
                    </div>
                  ))}
                  <div
                    className="card-sm border-2 border-dashed border-gray-700 flex items-center justify-center cursor-pointer hover:border-gray-600 transition-colors min-h-[80px] text-sm text-gray-500"
                    onClick={() => setShowAddTeam(dept.id)}
                  >
                    + Add Team
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
