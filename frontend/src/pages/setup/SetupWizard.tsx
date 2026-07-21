import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { setupApi } from '../../api/setup'
import { useAuthStore } from '../../store/authStore'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const STEPS = ['Organization','Departments','Teams','Shift Templates','Leave Policies','Complete']

interface Dept { id: string; name: string; code?: string }
interface Team { id: string; name: string; deptId: string }
interface ShiftTmpl { id: string; name: string; code: string; startTime: string; endTime: string; color: string }
interface LeaveP { id: string; name: string; code: string; daysPerYear: number }

export default function SetupWizard() {
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const { setAuth, theme } = useAuthStore()
  const navigate = useNavigate()
  const isDark = theme === 'dark'

  // Step 0
  const [org, setOrg] = useState({
    name: '', timezone: 'Asia/Kolkata', country: 'India', currency: 'INR',
    adminFirstName: '', adminLastName: '', adminEmail: '', adminPassword: ''
  })
  // Step 1
  const [depts, setDepts]   = useState<Dept[]>([])
  const [deptForm, setDeptForm] = useState({ name: '', code: '' })
  // Step 2
  const [teams, setTeams]   = useState<Team[]>([])
  const [teamForm, setTeamForm] = useState({ name: '', deptId: '' })
  // Step 3
  const [shifts, setShifts] = useState<ShiftTmpl[]>([])
  const [shiftForm, setShiftForm] = useState({ name: '', code: '', startTime: '06:30', endTime: '15:30', color: '#3b82f6', isOvernight: false })
  // Step 4
  const [leaves, setLeaves] = useState<LeaveP[]>([])
  const [leaveForm, setLeaveForm] = useState({ name: '', code: '', daysPerYear: 12, carryForward: false })

  const bg   = isDark ? 'bg-gray-950'   : 'bg-gray-50'
  const card = isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200 shadow-sm'
  const text = isDark ? 'text-gray-100' : 'text-gray-900'
  const muted= isDark ? 'text-gray-400' : 'text-gray-500'

  // ── STEP 0: Create org ──────────────────────────────────────────
  const handleOrgSubmit = async () => {
    if (!org.name || !org.adminEmail || !org.adminPassword || !org.adminFirstName) {
      toast.error('All fields are required'); return
    }
    setLoading(true)
    try {
      const data = await setupApi.initialize({ ...org, workingDays: 'MON,TUE,WED,THU,FRI', weekendPolicy: 'FIXED' })
      setAuth(data.token, { userId: data.userId, email: data.email, fullName: data.fullName, role: data.role, orgId: data.orgId, setupComplete: false })
      toast.success('Organization created!')
      setStep(1)
    } catch (e: any) { toast.error(e.response?.data?.message || 'Error creating organization') }
    finally { setLoading(false) }
  }

  // ── STEP 1: Departments ─────────────────────────────────────────
  const addDept = async () => {
    if (!deptForm.name) { toast.error('Department name required'); return }
    setLoading(true)
    try {
      const d = await setupApi.createDepartment({ name: deptForm.name, code: deptForm.code })
      setDepts(p => [...p, d])
      setDeptForm({ name: '', code: '' })
      toast.success('Department added')
    } catch (e: any) { toast.error('Error adding department') }
    finally { setLoading(false) }
  }

  // ── STEP 2: Teams ───────────────────────────────────────────────
  const addTeam = async () => {
    if (!teamForm.name || !teamForm.deptId) { toast.error('Team name and department required'); return }
    setLoading(true)
    try {
      const t = await setupApi.createTeam({ name: teamForm.name, departmentId: teamForm.deptId })
      setTeams(p => [...p, { ...t, deptId: teamForm.deptId }])
      setTeamForm(f => ({ ...f, name: '' }))
      toast.success('Team added')
    } catch (e: any) { toast.error('Error adding team') }
    finally { setLoading(false) }
  }

  // ── STEP 3: Shift templates ─────────────────────────────────────
  const addShift = async () => {
    if (!shiftForm.name || !shiftForm.code) { toast.error('Name and code required'); return }
    setLoading(true)
    try {
      const s = await setupApi.createShiftTemplate(shiftForm)
      setShifts(p => [...p, s])
      setShiftForm({ name: '', code: '', startTime: '06:30', endTime: '15:30', color: '#3b82f6', isOvernight: false })
      toast.success('Shift template added')
    } catch (e: any) { toast.error('Error adding shift template') }
    finally { setLoading(false) }
  }

  // ── STEP 4: Leave policies ──────────────────────────────────────
  const addLeave = async () => {
    if (!leaveForm.name || !leaveForm.code) { toast.error('Name and code required'); return }
    setLoading(true)
    try {
      const l = await setupApi.createLeavePolicy({ ...leaveForm, requiresDoc: false })
      setLeaves(p => [...p, l])
      setLeaveForm({ name: '', code: '', daysPerYear: 12, carryForward: false })
      toast.success('Leave policy added')
    } catch (e: any) { toast.error('Error adding leave policy') }
    finally { setLoading(false) }
  }

  // ── STEP 5: Complete ────────────────────────────────────────────
  const completeSetup = async () => {
    setLoading(true)
    try {
      await setupApi.complete()
      toast.success('Setup complete! Welcome to ShiftSync.')
      navigate('/dashboard')
    } catch (e: any) { toast.error('Error completing setup') }
    finally { setLoading(false) }
  }

  return (
    <div className={`min-h-screen ${bg} py-10 px-4`}>
      <div className="max-w-xl mx-auto">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-black text-lg mx-auto mb-3">S</div>
          <h1 className={`text-2xl font-black tracking-tight ${text}`}>ShiftSync Setup Wizard</h1>
          <p className={`text-sm mt-1 ${muted}`}>Configure your organization in {STEPS.length} steps</p>
        </div>

        {/* Progress bar */}
        <div className="flex items-center mb-8 overflow-x-auto pb-2">
          {STEPS.map((s, i) => (
            <div key={i} className="flex items-center flex-shrink-0">
              <div className="flex flex-col items-center">
                <div className={clsx('w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all',
                  i < step  ? 'bg-emerald-500 text-white' :
                  i === step ? 'bg-blue-600 text-white ring-4 ring-blue-500/20' :
                               'bg-gray-800 text-gray-500 border border-gray-700')}>
                  {i < step ? '✓' : i + 1}
                </div>
                <div className={`text-xs mt-1 whitespace-nowrap ${i === step ? 'text-blue-400' : muted}`}>{s}</div>
              </div>
              {i < STEPS.length - 1 && (
                <div className={clsx('h-0.5 w-8 mx-1 mt-[-14px] transition-all', i < step ? 'bg-emerald-500' : 'bg-gray-800')} />
              )}
            </div>
          ))}
        </div>

        {/* Step content */}
        <div className={`rounded-2xl border p-8 ${card}`}>

          {/* STEP 0 */}
          {step === 0 && (
            <div>
              <h2 className={`text-lg font-bold mb-1 ${text}`}>Create Your Organization</h2>
              <p className={`text-sm mb-6 ${muted}`}>Set up your company and admin account.</p>
              <div className="space-y-4">
                <div className="form-group">
                  <label className="input-label">Company Name *</label>
                  <input className="input" placeholder="Capgemini EIS Tower" value={org.name} onChange={e => setOrg({ ...org, name: e.target.value })} />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="input-label">Timezone</label>
                    <select className="input" value={org.timezone} onChange={e => setOrg({ ...org, timezone: e.target.value })}>
                      <option value="Asia/Kolkata">India (IST)</option>
                      <option value="America/New_York">US Eastern</option>
                      <option value="Europe/London">UK (GMT)</option>
                      <option value="Asia/Singapore">Singapore</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="input-label">Country</label>
                    <select className="input" value={org.country} onChange={e => setOrg({ ...org, country: e.target.value })}>
                      <option>India</option><option>USA</option><option>UK</option><option>Singapore</option>
                    </select>
                  </div>
                </div>
                <hr className={isDark ? 'border-gray-800' : 'border-gray-200'} />
                <p className={`text-xs font-semibold uppercase tracking-wide ${muted}`}>Admin Account</p>
                <div className="form-row">
                  <div className="form-group">
                    <label className="input-label">First Name *</label>
                    <input className="input" placeholder="Vanjari" value={org.adminFirstName} onChange={e => setOrg({ ...org, adminFirstName: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="input-label">Last Name *</label>
                    <input className="input" placeholder="Bharath" value={org.adminLastName} onChange={e => setOrg({ ...org, adminLastName: e.target.value })} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="input-label">Email *</label>
                  <input className="input" type="email" placeholder="admin@company.com" value={org.adminEmail} onChange={e => setOrg({ ...org, adminEmail: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="input-label">Password * (min 8 chars)</label>
                  <input className="input" type="password" placeholder="••••••••" value={org.adminPassword} onChange={e => setOrg({ ...org, adminPassword: e.target.value })} />
                </div>
                <button className="btn-primary w-full justify-center py-2.5" onClick={handleOrgSubmit} disabled={loading || !org.name || !org.adminEmail || !org.adminPassword}>
                  {loading ? 'Creating...' : 'Create Organization & Continue →'}
                </button>
              </div>
            </div>
          )}

          {/* STEP 1 */}
          {step === 1 && (
            <div>
              <h2 className={`text-lg font-bold mb-1 ${text}`}>Create Departments</h2>
              <p className={`text-sm mb-5 ${muted}`}>Add departments like EIS, Middleware, DevOps. You can add more later.</p>
              <div className="flex gap-2 mb-4">
                <input className="input flex-1" placeholder="Department name (e.g. EIS)" value={deptForm.name} onChange={e => setDeptForm({ ...deptForm, name: e.target.value })} onKeyDown={e => e.key === 'Enter' && addDept()} />
                <input className="input w-24" placeholder="Code" value={deptForm.code} onChange={e => setDeptForm({ ...deptForm, code: e.target.value })} />
                <button className="btn-primary btn-sm whitespace-nowrap" onClick={addDept} disabled={!deptForm.name || loading}>+ Add</button>
              </div>
              {depts.length > 0 && (
                <div className="space-y-2 mb-5">
                  {depts.map((d, i) => (
                    <div key={i} className={`flex items-center gap-2 p-3 rounded-lg ${isDark ? 'bg-gray-800' : 'bg-gray-50'}`}>
                      <span className="text-emerald-400">✓</span>
                      <span className={`text-sm font-medium ${text}`}>{d.name}</span>
                      {d.code && <span className={`text-xs ${muted}`}>{d.code}</span>}
                    </div>
                  ))}
                </div>
              )}
              <div className="flex gap-3">
                <button className="btn-secondary" onClick={() => setStep(0)}>← Back</button>
                <button className="btn-primary flex-1 justify-center" onClick={() => setStep(2)} disabled={depts.length === 0}>
                  Continue with {depts.length} department{depts.length !== 1 ? 's' : ''} →
                </button>
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div>
              <h2 className={`text-lg font-bold mb-1 ${text}`}>Create Teams</h2>
              <p className={`text-sm mb-5 ${muted}`}>Add teams within each department. E.g. L1, L2, L3 under EIS.</p>
              <div className="flex gap-2 mb-4">
                <input className="input flex-1" placeholder="Team name (e.g. L1 Support)" value={teamForm.name} onChange={e => setTeamForm({ ...teamForm, name: e.target.value })} onKeyDown={e => e.key === 'Enter' && addTeam()} />
                <select className="input w-36" value={teamForm.deptId} onChange={e => setTeamForm({ ...teamForm, deptId: e.target.value })}>
                  <option value="">Dept...</option>
                  {depts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
                <button className="btn-primary btn-sm whitespace-nowrap" onClick={addTeam} disabled={!teamForm.name || !teamForm.deptId || loading}>+ Add</button>
              </div>
              {teams.length > 0 && (
                <div className="space-y-2 mb-5">
                  {teams.map((t, i) => {
                    const dept = depts.find(d => d.id === t.deptId)
                    return (
                      <div key={i} className={`flex items-center gap-2 p-3 rounded-lg ${isDark ? 'bg-gray-800' : 'bg-gray-50'}`}>
                        <span className="text-emerald-400">✓</span>
                        <span className={`text-sm font-medium ${text}`}>{t.name}</span>
                        {dept && <span className={`text-xs ${muted}`}>in {dept.name}</span>}
                      </div>
                    )
                  })}
                </div>
              )}
              <div className="flex gap-3">
                <button className="btn-secondary" onClick={() => setStep(1)}>← Back</button>
                <button className="btn-primary flex-1 justify-center" onClick={() => setStep(3)}>Continue →</button>
              </div>
            </div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div>
              <h2 className={`text-lg font-bold mb-1 ${text}`}>Shift Templates</h2>
              <p className={`text-sm mb-5 ${muted}`}>Define your shift types: Morning, Evening, Night, etc.</p>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div className="form-group">
                  <label className="input-label">Shift Name</label>
                  <input className="input" placeholder="Morning Shift" value={shiftForm.name} onChange={e => setShiftForm({ ...shiftForm, name: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="input-label">Code (1-3 chars)</label>
                  <input className="input" placeholder="M" maxLength={3} value={shiftForm.code} onChange={e => setShiftForm({ ...shiftForm, code: e.target.value.toUpperCase() })} />
                </div>
                <div className="form-group">
                  <label className="input-label">Start Time</label>
                  <input className="input" type="time" value={shiftForm.startTime} onChange={e => setShiftForm({ ...shiftForm, startTime: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="input-label">End Time</label>
                  <input className="input" type="time" value={shiftForm.endTime} onChange={e => setShiftForm({ ...shiftForm, endTime: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="input-label">Color</label>
                  <input className="input h-10 p-1" type="color" value={shiftForm.color} onChange={e => setShiftForm({ ...shiftForm, color: e.target.value })} />
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input type="checkbox" className="w-4 h-4 accent-blue-500" checked={shiftForm.isOvernight} onChange={e => setShiftForm({ ...shiftForm, isOvernight: e.target.checked })} />
                    <span className={text}>Overnight shift</span>
                  </label>
                </div>
              </div>
              <button className="btn-secondary w-full mb-4" onClick={addShift} disabled={!shiftForm.name || !shiftForm.code || loading}>+ Add Shift Template</button>
              {shifts.length > 0 && (
                <div className="space-y-2 mb-4">
                  {shifts.map((s, i) => (
                    <div key={i} className={`flex items-center gap-3 p-3 rounded-lg ${isDark ? 'bg-gray-800' : 'bg-gray-50'}`}>
                      <div className="w-5 h-5 rounded flex-shrink-0" style={{ background: s.color }} />
                      <span className={`text-sm font-medium ${text}`}>{s.name}</span>
                      <span className={`text-xs font-mono ${muted}`}>{s.startTime} – {s.endTime}</span>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex gap-3">
                <button className="btn-secondary" onClick={() => setStep(2)}>← Back</button>
                <button className="btn-primary flex-1 justify-center" onClick={() => setStep(4)}>Continue →</button>
              </div>
            </div>
          )}

          {/* STEP 4 */}
          {step === 4 && (
            <div>
              <h2 className={`text-lg font-bold mb-1 ${text}`}>Leave Policies</h2>
              <p className={`text-sm mb-5 ${muted}`}>Configure leave types: Casual, Sick, Earned, Comp Off, etc.</p>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div className="form-group">
                  <label className="input-label">Policy Name</label>
                  <input className="input" placeholder="Casual Leave" value={leaveForm.name} onChange={e => setLeaveForm({ ...leaveForm, name: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="input-label">Code</label>
                  <input className="input" placeholder="CL" value={leaveForm.code} onChange={e => setLeaveForm({ ...leaveForm, code: e.target.value.toUpperCase() })} />
                </div>
                <div className="form-group">
                  <label className="input-label">Days Per Year</label>
                  <input className="input" type="number" min={0} value={leaveForm.daysPerYear} onChange={e => setLeaveForm({ ...leaveForm, daysPerYear: +e.target.value })} />
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input type="checkbox" className="w-4 h-4 accent-blue-500" checked={leaveForm.carryForward} onChange={e => setLeaveForm({ ...leaveForm, carryForward: e.target.checked })} />
                    <span className={text}>Carry forward</span>
                  </label>
                </div>
              </div>
              <button className="btn-secondary w-full mb-4" onClick={addLeave} disabled={!leaveForm.name || !leaveForm.code || loading}>+ Add Leave Policy</button>
              {leaves.length > 0 && (
                <div className="space-y-2 mb-4">
                  {leaves.map((l, i) => (
                    <div key={i} className={`flex items-center gap-3 p-3 rounded-lg ${isDark ? 'bg-gray-800' : 'bg-gray-50'}`}>
                      <span className="text-emerald-400">✓</span>
                      <span className={`text-sm font-medium ${text}`}>{l.name}</span>
                      <span className={`text-xs ${muted}`}>{l.daysPerYear} days/year</span>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex gap-3">
                <button className="btn-secondary" onClick={() => setStep(3)}>← Back</button>
                <button className="btn-primary flex-1 justify-center" onClick={() => setStep(5)}>Continue →</button>
              </div>
            </div>
          )}

          {/* STEP 5: Complete */}
          {step === 5 && (
            <div className="text-center py-4">
              <div className="text-5xl mb-5">🎉</div>
              <h2 className={`text-2xl font-black mb-3 ${text}`}>Setup Complete!</h2>
              <p className={`text-sm mb-8 ${muted}`}>Your organization is configured. Click below to launch your dashboard and start managing your team.</p>
              <div className={`rounded-xl p-5 mb-8 text-left space-y-2.5 ${isDark ? 'bg-gray-800' : 'bg-gray-50'}`}>
                {[
                  '✓ Organization created',
                  `✓ ${depts.length} department(s) configured`,
                  `✓ ${teams.length} team(s) configured`,
                  `✓ ${shifts.length} shift template(s) configured`,
                  `✓ ${leaves.length} leave policy(ies) configured`
                ].map((item, i) => (
                  <div key={i} className={`flex items-center gap-2 text-sm ${item.startsWith('✓') ? 'text-emerald-400' : muted}`}>{item}</div>
                ))}
              </div>
              <button className="btn-primary w-full justify-center py-3 text-base" onClick={completeSetup} disabled={loading}>
                {loading ? 'Launching...' : '🚀 Launch Dashboard →'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
