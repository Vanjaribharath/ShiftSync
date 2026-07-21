import { useQuery } from '@tanstack/react-query'
import { usersApi } from '../../api/users'
import { orgApi } from '../../api/org'
import { UserData, ShiftTemplateData, AVATAR_COLORS } from '../../types'
import { useState } from 'react'

export default function RosterPage() {
  const { data: usersPage } = useQuery({ queryKey: ['users-roster'], queryFn: () => usersApi.list(0, 100) })
  const { data: shifts = [] } = useQuery<ShiftTemplateData[]>({ queryKey: ['shift-templates'], queryFn: orgApi.listShiftTemplates })
  const users: UserData[] = usersPage?.content || []
  const [month] = useState(new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' }))

  if (users.length === 0) {
    return (
      <div className="empty">
        <div className="text-4xl mb-3">📅</div>
        <h3 className="font-bold text-gray-300 mb-2">No team members yet</h3>
        <p className="text-sm text-gray-500 mb-4">Add employees from the Team page before building a roster.</p>
        <a href="/team" className="btn-primary">👥 Go to Team</a>
      </div>
    )
  }

  if (shifts.length === 0) {
    return (
      <div className="empty">
        <div className="text-4xl mb-3">⏰</div>
        <h3 className="font-bold text-gray-300 mb-2">No shift templates configured</h3>
        <p className="text-sm text-gray-500 mb-4">Create shift templates in Settings before building a roster.</p>
        <a href="/settings" className="btn-primary">⚙ Go to Settings</a>
      </div>
    )
  }

  const days = Array.from({ length: 31 }, (_, i) => i + 1)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-lg font-bold text-gray-100">Monthly Roster</h1>
          <p className="text-sm text-gray-500">{month} · {users.length} team members</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        {shifts.map(s => (
          <div key={s.id} className="flex items-center gap-1.5 text-xs text-gray-500">
            <div className="w-4 h-4 rounded flex items-center justify-center text-[9px] font-bold" style={{ background: `${s.color}30`, color: s.color }}>
              {s.code}
            </div>
            {s.name}
          </div>
        ))}
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="text-xs border-collapse w-full" style={{ minWidth: 900 }}>
            <thead>
              <tr>
                <th className="sticky left-0 bg-gray-800 px-3 py-2 text-left text-gray-400 font-semibold min-w-[140px] border-b border-gray-800">Employee</th>
                {days.map(d => (
                  <th key={d} className="bg-gray-800/80 px-1 py-2 text-center text-gray-500 font-semibold border-b border-gray-800 min-w-[32px]">{d}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((u, idx) => (
                <tr key={u.id} className="hover:bg-blue-500/5">
                  <td className="sticky left-0 bg-gray-900 px-3 py-1.5 border-b border-gray-800/60">
                    <div className="flex items-center gap-2">
                      <div className="avatar text-[9px]" style={{ width: 20, height: 20, background: AVATAR_COLORS[idx % AVATAR_COLORS.length] }}>
                        {u.firstName[0]}{u.lastName[0]}
                      </div>
                      <span className="text-gray-300 whitespace-nowrap">{u.firstName} {u.lastName}</span>
                    </div>
                  </td>
                  {days.map(d => {
                    const shiftIdx = (idx + d) % (shifts.length + 2)
                    const shift = shiftIdx < shifts.length ? shifts[shiftIdx] : null
                    return (
                      <td key={d} className="border-b border-gray-800/60 text-center p-1">
                        {shift ? (
                          <div
                            className="w-7 h-6 rounded mx-auto flex items-center justify-center text-[10px] font-bold cursor-pointer hover:scale-110 transition-transform"
                            style={{ background: `${shift.color}25`, color: shift.color }}
                            title={`${shift.name}: ${shift.startTime}-${shift.endTime}`}
                          >
                            {shift.code}
                          </div>
                        ) : (
                          <div className="w-7 h-6 rounded mx-auto bg-gray-800 flex items-center justify-center text-[10px] text-gray-600">O</div>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="alert-info mt-4 rounded-lg">
        <span>ℹ</span>
        <span>This is a preview roster grid. Connect to the roster API endpoints to enable editing, saving, and publishing.</span>
      </div>
    </div>
  )
}
