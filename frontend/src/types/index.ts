export interface AuthUser {
  userId: string
  email: string
  fullName: string
  role: string
  orgId: string
  setupComplete: boolean
}

export interface SetupStatus {
  setupComplete: boolean
  hasOrganization: boolean
  departmentCount: number
  teamCount: number
  userCount: number
  shiftTemplateCount: number
  leavePolicyCount: number
  orgName?: string
  timezone?: string
}

export interface DashboardData {
  totalEmployees: number
  activeDepartments: number
  activeTeams: number
  pendingLeaves: number
  openViolations: number
  setupComplete: boolean
  orgName: string
}

export interface UserData {
  id: string
  employeeCode?: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  level?: string
  defaultShift?: string
  wfhEligible: boolean
  isActive: boolean
  isVerified: boolean
  joinDate?: string
  createdAt: string
  departmentName?: string
  teamName?: string
  roleName?: string
  systemRole?: string
  managerName?: string
}

export interface DepartmentData {
  id: string
  name: string
  code?: string
  description?: string
  isArchived: boolean
  createdAt: string
  orgName?: string
}

export interface TeamData {
  id: string
  name: string
  description?: string
  isArchived: boolean
  createdAt: string
  departmentId: string
  departmentName: string
}

export interface ShiftTemplateData {
  id: string
  name: string
  code: string
  startTime: string
  endTime: string
  color: string
  isOvernight: boolean
  isActive: boolean
  createdAt: string
}

export interface LeavePolicyData {
  id: string
  name: string
  code: string
  daysPerYear: number
  carryForward: boolean
  maxCarry?: number
  requiresDoc: boolean
  isActive: boolean
  createdAt: string
}

export interface RoleData {
  id: string
  name: string
  systemRole: string
  isCustom: boolean
}

export interface PagedResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}

export type ShiftCode = 'M' | 'E' | 'N' | 'G' | 'L' | 'W' | 'O' | 'H'

export const SHIFT_INFO: Record<ShiftCode, { label: string; time: string; cls: string }> = {
  M: { label: 'Morning',  time: '6:30 – 15:30',  cls: 'shift-M' },
  E: { label: 'Evening',  time: '14:00 – 23:00', cls: 'shift-E' },
  N: { label: 'Night',    time: '22:00 – 7:00',  cls: 'shift-N' },
  G: { label: 'General',  time: '9:00 – 18:00',  cls: 'shift-G' },
  L: { label: 'Leave',    time: '—',             cls: 'shift-L' },
  W: { label: 'Week Off', time: '—',             cls: 'shift-W' },
  O: { label: 'Off',      time: '—',             cls: 'shift-O' },
  H: { label: 'Holiday',  time: '—',             cls: 'shift-H' }
}

export const LEVEL_BADGE: Record<string, string> = {
  L1: 'badge-green', L2: 'badge-blue', L3: 'badge-purple',
  LEAD: 'badge-yellow', MANAGER: 'badge-orange', DM: 'badge-red',
  SUPER_ADMIN: 'badge-red', HR: 'badge-cyan'
}

export const AVATAR_COLORS = [
  'linear-gradient(135deg,#2563eb,#7c3aed)',
  'linear-gradient(135deg,#059669,#0891b2)',
  'linear-gradient(135deg,#f97316,#ef4444)',
  'linear-gradient(135deg,#0891b2,#7c3aed)',
  'linear-gradient(135deg,#7c3aed,#db2777)',
  'linear-gradient(135deg,#d97706,#f97316)',
  'linear-gradient(135deg,#16a34a,#2563eb)',
  'linear-gradient(135deg,#db2777,#7c3aed)',
]
