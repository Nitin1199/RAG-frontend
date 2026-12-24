import { useContext } from 'react'
import { CurrentUserContext } from '@/context/currentUserContext'

export function useCurrentUser() {
  return useContext(CurrentUserContext)
}
