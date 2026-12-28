export type UserRole = 'user' | 'admin'

// The name and email saved in the application. Empty if not set.
export interface Profile {
  name: string
  email: string
}

// Mirrors the data of GET /api/me.
export interface UserAccess {
  userId: string
  businessUnit: string
  isEmployee: boolean
  accessGroups: string[]
  businessUnitLabel: string
  accessGroupLabels: string[]
  roles: UserRole[]
  profile: Profile
}

// Access from the backend, plus display details: the saved profile, else Auth0's.
export interface CurrentUser extends UserAccess {
  name?: string
  email?: string
  picture?: string
}
