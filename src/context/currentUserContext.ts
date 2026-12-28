import { createContext } from 'react'
import type { CurrentUser, Profile } from '@/types/user'

export type AuthStatus =
  | 'loading'
  | 'signed-out'
  | 'ready'
  | 'unprovisioned'
  | 'no-permission'
  | 'session-expired'
  | 'error'

export interface CurrentUserContextValue {
  status: AuthStatus
  // Set only when status is 'ready'.
  user: CurrentUser | null
  // Signed in with Auth0, whether or not the backend accepts the account.
  email?: string | undefined
  errorMessage?: string | undefined
  signIn: () => void
  signOut?: () => void
  retry: () => void
  // Applies a saved profile without loading the user again.
  setProfile: (profile: Profile) => void
}

export const CurrentUserContext = createContext<CurrentUserContextValue>({
  status: 'signed-out',
  user: null,
  signIn: () => {},
  retry: () => {},
  setProfile: () => {},
})
