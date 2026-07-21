import { useQuery } from '@tanstack/react-query'
import { orgApi } from '../../api/org'
import { LeavePolicyData } from '../../types'

export default function LeavesPage() {
  const { data: policies = [] } = useQuery<LeavePolicyData[]>({ queryKey: ['leave-policies'], queryFn: orgApi.listLeavePolicies })

  if (policies.length === 0) {
    return (
      <div className="empty">
        <div className="text-4xl mb-3">🏖</div>
        <h3 className="font-bold text-gray-300 mb-2">No leave policies configured</h3>
        <p className="text-sm text-gray-500 mb-4">Set up leave policies in Settings to enable leave requests.</p>
        <a href="/settings" className="btn-primary">⚙ Go to Settings</a>
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-lg font-bold text-gray-100 mb-1">Leave Management</h1>
      <p className="text-sm text-gray-500 mb-6">Leave policies and balance tracking</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {policies.map(p => (
          <div key={p.id} className="stat-card">
            <div className="stat-label">{p.code}</div>
            <div className="stat-value text-blue-400">{p.daysPerYear}</div>
            <div className="text-xs text-gray-500 mt-1">{p.name} · days/year</div>
          </div>
        ))}
      </div>

      <div className="alert-info rounded-lg">
        <span>ℹ</span>
        <span>Leave request workflow (apply, approve, reject) connects to the leave_requests API once employees are active in the system.</span>
      </div>
    </div>
  )
}
