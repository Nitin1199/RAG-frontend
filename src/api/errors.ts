import { isAxiosError } from 'axios'
import type { ApiFailure } from '@/types/api'

export type ApiErrorKind =
  | 'session' // no usable token: sign in again
  | 'unprovisioned' // signed in, but pending or deactivated
  | 'permission' // token lacks access:rag
  | 'forbidden'
  | 'network'
  | 'request' // other 4xx
  | 'server'

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status: number | undefined
  readonly fieldErrors: { field: string; message: string }[]
  // The backend's stable code, where it sends one.
  readonly code: string | undefined

  constructor(
    kind: ApiErrorKind,
    message: string,
    status?: number,
    fieldErrors: { field: string; message: string }[] = [],
    code?: string,
  ) {
    super(message)
    this.name = 'ApiError'
    this.kind = kind
    this.status = status
    this.fieldErrors = fieldErrors
    this.code = code
  }
}

// The backend distinguishes its 403 responses only by message.
function kindOf(status: number, message: string | undefined): ApiErrorKind {
  if (status === 401) return 'session'
  if (status === 403) {
    if (message === 'User is not provisioned for this application') return 'unprovisioned'
    if (message === 'Insufficient permissions') return 'permission'
    return 'forbidden'
  }
  return status >= 500 ? 'server' : 'request'
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error

  if (isAxiosError<ApiFailure>(error) && error.response) {
    const { status, data } = error.response
    return new ApiError(
      kindOf(status, data?.message),
      data?.message ?? 'The request failed.',
      status,
      data?.errors ?? [],
      data?.code,
    )
  }

  return new ApiError('network', 'Could not reach the server. Check that the backend is running.')
}
