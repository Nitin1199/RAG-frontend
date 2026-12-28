import { useCallback, useEffect, useRef, useState } from 'react'
import { toApiError, type ApiError } from '@/api/errors'
import { getKnowledgeDocument } from '@/api/knowledgeApi'
import type { KnowledgeDocumentDetail } from '@/types/knowledge'
import { isUnfinished, REFRESH_MS } from './useDocumentList'

interface State {
  id: string
  document: KnowledgeDocumentDetail | null
  error: ApiError | null
}

// One document, read again while it is being processed.
export function useDocument(id: string | undefined) {
  const [state, setState] = useState<State | null>(null)
  const request = useRef(0)
  const current = state && state.id === id ? state : null

  const load = useCallback(async () => {
    if (!id) return
    const ticket = ++request.current
    try {
      const document = await getKnowledgeDocument(id)
      if (ticket === request.current) setState({ id, document, error: null })
    } catch (reason) {
      if (ticket !== request.current) return
      const error = toApiError(reason)
      // A failed refresh keeps what is on screen.
      setState((previous) => ({ id, document: previous?.id === id ? previous.document : null, error }))
    }
  }, [id])

  useEffect(() => {
    const timer = window.setTimeout(() => void load())
    return () => window.clearTimeout(timer)
  }, [load])

  useEffect(() => {
    if (!current?.document || !isUnfinished(current.document)) return
    let timer: number
    const refresh = () => {
      if (document.hidden) timer = window.setTimeout(refresh, REFRESH_MS)
      else void load()
    }
    timer = window.setTimeout(refresh, REFRESH_MS)
    return () => window.clearTimeout(timer)
  }, [current, load])

  return { document: current?.document ?? null, error: current?.error ?? null, reload: () => void load() }
}
