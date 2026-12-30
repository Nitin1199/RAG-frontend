import { AxiosError, type AxiosResponse } from 'axios'
import { describe, expect, it } from 'vitest'
import { toApiError } from '@/api/errors'

describe('an error response', () => {
  it('keeps the backend code', () => {
    const data = { success: false, code: 'PII_REDACTION_FAILED', message: 'PII detection failed.', errors: [] }
    const response = { status: 503, data } as AxiosResponse

    expect(toApiError(new AxiosError('failed', 'ERR', undefined, undefined, response)).code).toBe('PII_REDACTION_FAILED')
  })
})
