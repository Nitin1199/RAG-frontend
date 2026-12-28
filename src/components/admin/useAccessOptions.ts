import { useEffect, useState } from 'react'
import { getAccessOptions } from '@/api/adminApi'
import { toApiError } from '@/api/errors'
import type { AccessOptions } from '@/types/admin'

interface OptionsState {
  options: AccessOptions | null
  error: string | null
}

const loading: OptionsState = { options: null, error: null }

export function useAccessOptions() {
  const [state, setState] = useState(loading)
  // Bumped to fetch again.
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let current = true
    getAccessOptions().then(
      (options) => {
        if (current) setState({ options, error: null })
      },
      (error: unknown) => {
        if (current) setState({ options: null, error: toApiError(error).message })
      },
    )
    return () => {
      current = false
    }
  }, [attempt])

  const retry = () => {
    setState(loading)
    setAttempt((value) => value + 1)
  }

  return { ...state, retry }
}
