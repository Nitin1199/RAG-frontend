export type UserRole = 'user' | 'admin'

// Mirrors the data of GET /api/me.
export interface UserAccess {
  userId: string
  businessUnit: string
  isEmployee: boolean
  accessGroups: string[]
  roles: UserRole[]
}

// Access from the backend, plus display details from the Auth0 profile.
export interface CurrentUser extends UserAccess {
  name?: string
  email?: string
  picture?: string
}
