import axios, { isAxiosError } from 'axios'
import { env } from '@/config/env'
import { ApiError, toApiError } from './errors'

interface AuthHandlers {
  getToken: () => Promise<string | undefined>
  onSessionExpired: () => void
  // The account was deactivated or lost its permission while in use.
  onAccessChanged: () => void
}

// Supplied by the React tree, which owns the Auth0 client. The token is asked
// for on each request and is never stored here.
let auth: AuthHandlers | null = null

export function setAuthHandlers(handlers: AuthHandlers) {
  auth = handlers
}

// Auth0 error codes that only a new interactive sign-in can fix.
const SIGN_IN_AGAIN = ['login_required', 'consent_required', 'interaction_required', 'missing_refresh_token']

async function accessToken(): Promise<string> {
  if (!auth) throw new ApiError('session', 'You are not signed in.')

  let token: string | undefined
  try {
    token = await auth.getToken()
  } catch (error) {
    const code = (error as { error?: unknown }).error
    if (typeof code === 'string' && SIGN_IN_AGAIN.includes(code)) {
      throw new ApiError('session', 'Your session has expired.')
    }
    throw new ApiError('network', 'Could not reach the sign-in service.')
  }

  if (!token) throw new ApiError('session', 'Your session has expired.')
  return token
}

export const api = axios.create({ baseURL: env.apiBaseUrl, timeout: 30_000 })

api.interceptors.request.use(async (config) => {
  config.headers.Authorization = `Bearer ${await accessToken()}`
  return config
})

api.interceptors.response.use(undefined, (error: unknown) => {
  const apiError = toApiError(error)
  if (apiError.kind === 'session') auth?.onSessionExpired()

  // /api/me reports these itself; asking for it again from here would loop.
  const url = isAxiosError(error) ? error.config?.url : undefined
  const lostAdmin = apiError.status === 403 && apiError.message === 'Administrator access required.'
  if (url !== '/api/me' && (lostAdmin || apiError.kind === 'unprovisioned' || apiError.kind === 'permission')) {
    auth?.onAccessChanged()
  }
  return Promise.reject(apiError)
})
