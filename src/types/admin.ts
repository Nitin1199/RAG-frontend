import type { UserRole } from './user'

export const USER_STATUSES = ['pending', 'active', 'deactivated'] as const
export type ListStatus = (typeof USER_STATUSES)[number]

// An item of GET /api/admin/users. It does not include access groups or employee status.
export interface AdminUser {
  userId: string
  email: string
  name: string
  businessUnit: string
  createdAt: string
  isActive: boolean
  status: 'PENDING' | 'ACTIVE' | 'DEACTIVATED'
  roles: UserRole[]
}

export interface AdminUserPage {
  items: AdminUser[]
  continuationToken: string | null
}

// Body of the activate and reactivate requests.
export interface AccessInput {
  businessUnit: string
  isEmployee: boolean
  accessGroups: string[]
}

export interface StatusChangeResult extends AdminUser {
  isEmployee: boolean
  accessGroups: string[]
  updatedAt: string
  // false: the change was made but its audit entry is still waiting to be written.
  auditRecorded: boolean
}
