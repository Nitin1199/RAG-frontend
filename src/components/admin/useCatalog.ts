import { useEffect, useState } from 'react'
import { listCatalog } from '@/api/adminApi'
import { toApiError } from '@/api/errors'
import type { CatalogEntry, CatalogKind } from '@/types/admin'

interface CatalogState {
  entries: CatalogEntry[] | null
  error: string | null
}

const loading: CatalogState = { entries: null, error: null }

export function useCatalog(kind: CatalogKind) {
  const [state, setState] = useState(loading)
  // Bumped to fetch again.
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let current = true
    listCatalog(kind).then(
      (entries) => {
        if (current) setState({ entries, error: null })
      },
      (error: unknown) => {
        if (current) setState({ entries: null, error: toApiError(error).message })
      },
    )
    return () => {
      current = false
    }
  }, [kind, attempt])

  // The list stays on screen while it is fetched again after a change.
  const reload = () => setAttempt((value) => value + 1)

  const retry = () => {
    setState(loading)
    reload()
  }

  return { ...state, reload, retry }
}
