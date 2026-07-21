import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { orgApi } from '../../api/org'
import { ShiftTemplateData, LeavePolicyData } from '../../types'
import toast from 'react-hot-toast'
import clsx from 'clsx'

function AddShiftModal({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient()
  const [form, setForm] = useState({ name: '', code: '', startTime: '06:30', endTime: '15:30', color: '#3b82f6', isOvernight: false })
  const mutation = useMutation({
    mutationFn: () => orgApi.createShiftTemplate(form),
    onSuccess: () => { toast.success('Shift template created'); qc.invalidateQueries({ queryKey: ['shift-templates'] }); onClose() },
    onError: () => toast.error('Error creating shift template')
  })
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 w-full max-w-sm animate-fade-in">
        <h3 className="text-lg font-bold text-gray-100 mb-5">Add Shift Template</h3>
        <div className="space-y-4">
          <div className="form-row">
            <div className="form-group">
              <label className="input-label">Name *</label>
              <input className="input" placeholder="Morning Shift" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} autoFocus />
            </div>
            <div className="form-group">
              <label className="input-label">Code *</label>
              <input className="input" placeholder="M" maxLength={3} value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="input-label">Start Time</label>
              <input className="input" type="time" value={form.startTime} onChange={e => setForm({ ...form, startTime: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="input-label">End Time</label>
              <input className="input" type="time" value={form.endTime} onChange={e => setForm({ ...form, endTime: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="input-label">Color</label>
            <input className="input h-10 p-1" type="color" value={form.color} onChange={e => setForm({ ...form, color: e.target.value })} />
          </div>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" className="w-4 h-4 accent-blue-500" checked={form.isOvernight} onChange={e => setForm({ ...form, isOvernight: e.target.checked })} />
            <span className="text-gray-300">Overnight shift (crosses midnight)</span>
          </label>
        </div>
        <div className="flex gap-3 mt-6">
          <button className="btn-secondary flex-1 justify-center" onClick={onClose}>Cancel</button>
          <button className="btn-primary flex-1 justify-center" onClick={() => mutation.mutate()} disabled={!form.name || !form.code || mutation.isPending}>
            {mutation.isPending ? 'Creating...' : 'Create Template'}
          </button>
        </div>
      </div>
    </div>
  )
}

function AddLeaveModal({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient()
  const [form, setForm] = useState({ name: '', code: '', daysPerYear: 12, carryForward: false, requiresDoc: false })
  const mutation = useMutation({
    mutationFn: () => orgApi.createLeavePolicy(form),
    onSuccess: () => { toast.success('Leave policy created'); qc.invalidateQueries({ queryKey: ['leave-policies'] }); onClose() },
    onError: () => toast.error('Error creating leave policy')
  })
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 w-full max-w-sm animate-fade-in">
        <h3 className="text-lg font-bold text-gray-100 mb-5">Add Leave Policy</h3>
        <div className="space-y-4">
          <div className="form-row">
            <div className="form-group">
              <label className="input-label">Name *</label>
              <input className="input" placeholder="Casual Leave" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} autoFocus />
            </div>
            <div className="form-group">
              <label className="input-label">Code *</label>
              <input className="input" placeholder="CL" value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} />
            </div>
          </div>
          <div className="form-group">
            <label className="input-label">Days Per Year</label>
            <input className="input" type="number" min={0} value={form.daysPerYear} onChange={e => setForm({ ...form, daysPerYear: +e.target.value })} />
          </div>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" className="w-4 h-4 accent-blue-500" checked={form.carryForward} onChange={e => setForm({ ...form, carryForward: e.target.checked })} />
            <span className="text-gray-300">Allow carry forward</span>
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" className="w-4 h-4 accent-blue-500" checked={form.requiresDoc} onChange={e => setForm({ ...form, requiresDoc: e.target.checked })} />
            <span className="text-gray-300">Requires document/proof</span>
          </label>
        </div>
        <div className="flex gap-3 mt-6">
          <button className="btn-secondary flex-1 justify-center" onClick={onClose}>Cancel</button>
          <button className="btn-primary flex-1 justify-center" onClick={() => mutation.mutate()} disabled={!form.name || !form.code || mutation.isPending}>
            {mutation.isPending ? 'Creating...' : 'Create Policy'}
          </button>
        </div>
      </div>
    </div>
  )
}

const TABS = ['shifts', 'leave', 'notifications', 'integrations'] as const
type Tab = typeof TABS[number]
const TAB_LABELS: Record<Tab, string> = {
  shifts: 'Shift Templates', leave: 'Leave Policies',
  notifications: 'Notifications', integrations: 'Integrations'
}

export default function SettingsPage() {
  const [tab, setTab] = useState<Tab>('shifts')
  const [showAddShift, setShowAddShift] = useState(false)
  const [showAddLeave, setShowAddLeave] = useState(false)

  const { data: shifts = [] } = useQuery<ShiftTemplateData[]>({ queryKey: ['shift-templates'], queryFn: orgApi.listShiftTemplates })
  const { data: leavePolicies = [] } = useQuery<LeavePolicyData[]>({ queryKey: ['leave-policies'], queryFn: orgApi.listLeavePolicies })

  const [notifSettings, setNotifSettings] = useState([
    { label: 'Roster Published', desc: 'Alert when manager publishes roster', on: true },
    { label: 'Shift Tomorrow Reminder', desc: 'Alert 12 hours before your shift', on: true },
    { label: 'Leave Request Alert', desc: 'New leave requests to approve', on: true },
    { label: 'Swap Request', desc: 'Someone wants to swap with you', on: true },
    { label: 'Violation Alerts', desc: 'Policy breaches detected', on: true },
    { label: 'Weekly Digest Email', desc: 'Summary every Monday morning', on: false }
  ])

  const integrations = [
    { name: 'Microsoft Teams', desc: 'Shift notifications via Teams', status: 'connected', icon: '💬' },
    { name: 'Outlook Calendar', desc: 'Sync roster to Outlook', status: 'connected', icon: '📅' },
    { name: 'Jira', desc: 'Link on-call to incidents', status: 'pending', icon: '🔗' },
    { name: 'PagerDuty', desc: 'Escalate P1 incidents', status: 'disconnected', icon: '🚨' },
    { name: 'Slack', desc: 'Alerts via Slack channels', status: 'disconnected', icon: '💬' }
  ]

  return (
    <div>
      {showAddShift && <AddShiftModal onClose={() => setShowAddShift(false)} />}
      {showAddLeave && <AddLeaveModal onClose={() => setShowAddLeave(false)} />}

      <h1 className="text-lg font-bold text-gray-100 mb-1">Settings</h1>
      <p className="text-sm text-gray-500 mb-6">Configure shifts, leave policies, notifications and integrations</p>

      <div className="tabs mb-5 w-fit">
        {TABS.map(t => (
          <div key={t} className={clsx('tab', tab === t && 'active')} onClick={() => setTab(t)}>
            {TAB_LABELS[t]}
          </div>
        ))}
      </div>

      {tab === 'shifts' && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm font-bold text-gray-300">Shift Templates</div>
            <button className="btn-secondary btn-sm" onClick={() => setShowAddShift(true)}>+ Add Template</button>
          </div>
          {shifts.length === 0 ? (
            <div className="text-sm text-gray-500 text-center py-8">No shift templates yet. Add your first one.</div>
          ) : (
            <div className="space-y-2">
              {shifts.map(s => (
                <div key={s.id} className="flex items-center gap-3 p-3 bg-gray-800/60 rounded-lg border border-gray-800">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center text-xs font-black flex-shrink-0"
                    style={{ background: `${s.color}25`, color: s.color, border: `2px solid ${s.color}` }}>
                    {s.code}
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-gray-200">{s.name}</div>
                    <div className="text-xs text-gray-500">{s.startTime} – {s.endTime}{s.isOvernight ? ' · Overnight' : ''}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'leave' && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm font-bold text-gray-300">Leave Policies</div>
            <button className="btn-secondary btn-sm" onClick={() => setShowAddLeave(true)}>+ Add Policy</button>
          </div>
          {leavePolicies.length === 0 ? (
            <div className="text-sm text-gray-500 text-center py-8">No leave policies yet. Add your first one.</div>
          ) : (
            <div className="overflow-table">
              <table className="tbl">
                <thead><tr><th>Policy</th><th>Code</th><th>Days/Year</th><th>Carry Forward</th><th>Doc Required</th></tr></thead>
                <tbody>
                  {leavePolicies.map(l => (
                    <tr key={l.id}>
                      <td className="font-semibold text-gray-200">{l.name}</td>
                      <td><span className="badge-blue badge">{l.code}</span></td>
                      <td>{l.daysPerYear}</td>
                      <td>{l.carryForward ? 'Yes' : 'No'}</td>
                      <td>{l.requiresDoc ? 'Yes' : 'No'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'notifications' && (
        <div className="card">
          <div className="text-sm font-bold text-gray-300 mb-4">Notification Preferences</div>
          {notifSettings.map((s, i) => (
            <div key={i} className="flex items-center justify-between py-3 border-b border-gray-800 last:border-0">
              <div>
                <div className="text-sm font-medium text-gray-200">{s.label}</div>
                <div className="text-xs text-gray-500">{s.desc}</div>
              </div>
              <button
                className={clsx('w-10 h-5.5 rounded-full transition-colors relative flex-shrink-0', s.on ? 'bg-blue-600' : 'bg-gray-700')}
                style={{ width: 40, height: 22 }}
                onClick={() => {
                  const next = [...notifSettings]; next[i].on = !next[i].on; setNotifSettings(next)
                  toast.success(`${next[i].on ? 'Enabled' : 'Disabled'}: ${s.label}`)
                }}
              >
                <div className={clsx('absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all', s.on ? 'left-[19px]' : 'left-0.5')} />
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'integrations' && (
        <div className="card">
          <div className="text-sm font-bold text-gray-300 mb-4">Connected Integrations</div>
          <div className="space-y-2">
            {integrations.map((i, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-gray-800/60 rounded-lg border border-gray-800">
                <div className="flex items-center gap-3">
                  <span className="text-xl">{i.icon}</span>
                  <div>
                    <div className="text-sm font-semibold text-gray-200">{i.name}</div>
                    <div className="text-xs text-gray-500">{i.desc}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={clsx('badge', i.status === 'connected' ? 'badge-green' : i.status === 'pending' ? 'badge-yellow' : 'badge-gray')}>{i.status}</span>
                  <button className="btn-secondary btn-xs" onClick={() => toast(i.status === 'connected' ? `${i.name} disconnected` : `${i.name} connected!`)}>
                    {i.status === 'connected' ? 'Disconnect' : 'Connect'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
