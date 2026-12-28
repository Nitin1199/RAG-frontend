import type { UserRole } from './user'

export const USER_STATUSES = ['pending', 'active', 'deactivated'] as const
export type ListStatus = (typeof USER_STATUSES)[number]

// An item of GET /api/admin/users.
export interface AdminUser {
  userId: string
  email: string
  name: string
  businessUnit: string
  createdAt: string
  isActive: boolean
  status: 'PENDING' | 'ACTIVE' | 'DEACTIVATED'
  roles: UserRole[]
  isEmployee: boolean
  accessGroups: string[]
  // Display names. `businessUnit` and `accessGroups` hold permanent IDs.
  businessUnitLabel: string
  accessGroupLabels: string[]
}

export interface AdminUserPage {
  items: AdminUser[]
  continuationToken: string | null
}

// Data of GET /api/admin/access-options.
export interface AccessOption {
  id: string
  label: string
}

export interface AccessOptions {
  businessUnits: AccessOption[]
  accessGroups: AccessOption[]
}

// The two admin-managed lists, named as in the API path.
export const CATALOG_KINDS = ['business-units', 'access-groups'] as const
export type CatalogKind = (typeof CATALOG_KINDS)[number]

export interface CatalogEntry {
  id: string
  label: string
  description: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface CatalogEntryChanges {
  label?: string
  description?: string
  isActive?: boolean
}

// Body of the activate, reactivate and edit access requests.
export interface AccessInput {
  businessUnit: string
  isEmployee: boolean
  accessGroups: string[]
}

export interface StatusChangeResult extends AdminUser {
  updatedAt: string
  // false: the change was made but its audit entry is still waiting to be written.
  auditRecorded: boolean
}
