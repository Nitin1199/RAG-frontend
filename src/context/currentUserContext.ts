import { createContext } from 'react'
import type { CurrentUser } from '@/types/user'

export interface CurrentUserContextValue {
  // null until a user is authenticated.
  user: CurrentUser | null
  signOut?: () => void
}

// No provider yet, so nobody is signed in. Authentication will supply one.
export const CurrentUserContext = createContext<CurrentUserContextValue>({ user: null })
