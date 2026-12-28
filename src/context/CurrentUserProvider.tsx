import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useAuth0 } from '@auth0/auth0-react'
import { getCurrentUser } from '@/api/authApi'
import { setAuthHandlers } from '@/api/axiosInstance'
import { toApiError, type ApiError } from '@/api/errors'
import type { Profile, UserAccess } from '@/types/user'
import { CurrentUserContext, type AuthStatus, type CurrentUserContextValue } from './currentUserContext'

// The answer to one /api/me request, tagged with who and which attempt it was for.
type Result = { key: string } & ({ access: UserAccess } | { error: ApiError })

function statusOf(error: ApiError): AuthStatus {
  if (error.kind === 'session') return 'session-expired'
  if (error.kind === 'unprovisioned') return 'unprovisioned'
  if (error.kind === 'permission') return 'no-permission'
  return 'error'
}

export function CurrentUserProvider({ children }: { children: ReactNode }) {
  const { isLoading, isAuthenticated, user: profile, error: authError, getAccessTokenSilently, loginWithRedirect, logout } = useAuth0()
  const [result, setResult] = useState<Result | null>(null)
  const [attempt, setAttempt] = useState(0)
  // Set when any later API call reports that the session is no longer usable.
  const [expiredKey, setExpiredKey] = useState<string | null>(null)

  const key = isAuthenticated ? `${profile?.sub ?? ''}:${attempt}` : null

  useEffect(() => {
    setAuthHandlers({
      getToken: () => getAccessTokenSilently(),
      onSessionExpired: () => setExpiredKey(key),
      onAccessChanged: () => setAttempt((value) => value + 1),
    })
  }, [getAccessTokenSilently, key])

  useEffect(() => {
    if (!key) return
    const controller = new AbortController()
    getCurrentUser(controller.signal)
      .then((access) => {
        if (!controller.signal.aborted) setResult({ key, access })
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setResult({ key, error: toApiError(error) })
      })
    return () => controller.abort()
  }, [key])

  const signIn = useCallback(() => {
    const returnTo = window.location.pathname
    void loginWithRedirect({ appState: { returnTo } })
  }, [loginWithRedirect])

  const signOut = useCallback(() => {
    void logout({ logoutParams: { returnTo: window.location.origin } })
  }, [logout])

  const retry = useCallback(() => setAttempt((value) => value + 1), [])

  const setProfile = useCallback((saved: Profile) => {
    setResult((current) =>
      current && 'access' in current ? { ...current, access: { ...current.access, profile: saved } } : current,
    )
  }, [])

  const value = useMemo<CurrentUserContextValue>(() => {
    const base = { user: null, signIn, retry, setProfile }

    if (isLoading) return { ...base, status: 'loading' }
    if (!key) return { ...base, status: 'signed-out', errorMessage: authError?.message }

    const signedIn = { ...base, signOut, email: profile?.email }

    if (expiredKey === key) return { ...signedIn, status: 'session-expired' }
    if (result?.key !== key) return { ...signedIn, status: 'loading' }
    if ('error' in result) {
      return { ...signedIn, status: statusOf(result.error), errorMessage: result.error.message }
    }

    const name = result.access.profile.name || profile?.name
    const email = result.access.profile.email || profile?.email
    const picture = profile?.picture
    return {
      ...signedIn,
      status: 'ready',
      user: {
        ...result.access,
        ...(name && { name }),
        ...(email && { email }),
        ...(picture && { picture }),
      },
    }
  }, [isLoading, key, authError, profile, expiredKey, result, signIn, signOut, retry, setProfile])

  return <CurrentUserContext value={value}>{children}</CurrentUserContext>
}
