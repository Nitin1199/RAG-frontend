import { useCallback, useEffect, useRef, useState } from 'react'
import { toApiError } from '@/api/errors'
import { listKnowledgeDocuments } from '@/api/knowledgeApi'
import type { DocumentFilters, DocumentPage, KnowledgeDocument } from '@/types/knowledge'

const PAGE_SIZE = 20
const MAX_PAGE_SIZE = 100
// A page can be empty or short; this bounds how far one call reads.
const MAX_REQUESTS = 5
// The backend's worker looks for new documents this often.
export const REFRESH_MS = 10_000

// Reads until `wanted` documents are held or the list ends.
async function read(filters: DocumentFilters, wanted: number, from: string | null = null): Promise<DocumentPage> {
  const limit = Math.min(Math.max(wanted, PAGE_SIZE), MAX_PAGE_SIZE)
  const items: KnowledgeDocument[] = []
  let continuationToken = from
  for (let request = 0; request < MAX_REQUESTS; request++) {
    const page = await listKnowledgeDocuments(filters, limit, continuationToken)
    items.push(...page.items)
    continuationToken = page.continuationToken
    if (!continuationToken || items.length >= wanted) break
  }
  return { items, continuationToken }
}

interface ListState extends DocumentPage {
  // The filters these documents belong to.
  key: string
  isLoadingMore: boolean
  error: string | null
}

export const isUnfinished = ({ status }: KnowledgeDocument) => status === 'PENDING' || status === 'PROCESSING'

export function useDocumentList(filters: DocumentFilters) {
  const key = JSON.stringify(filters)
  const [state, setState] = useState<ListState | null>(null)
  // Only the latest request may change the list.
  const request = useRef(0)
  const current = state?.key === key ? state : null

  // Reads the list again from the start, as far as it is already shown.
  const load = useCallback(
    async (shown: number) => {
      const id = ++request.current
      const wanted = Math.max(shown, 1)
      const applied = JSON.parse(key) as DocumentFilters
      try {
        const page = await read(applied, wanted)
        if (id !== request.current) return
        setState({ ...page, key, isLoadingMore: false, error: null })
      } catch (reason) {
        if (id !== request.current) return
        const error = toApiError(reason).message
        // A failed refresh keeps what is on screen.
        setState((previous) =>
          previous?.key === key
            ? { ...previous, isLoadingMore: false, error }
            : { key, items: [], continuationToken: null, isLoadingMore: false, error },
        )
      }
    },
    [key],
  )

  useEffect(() => {
    // Deferred, so that an effect that is run and undone at once asks for nothing.
    const timer = window.setTimeout(() => void load(0))
    return () => window.clearTimeout(timer)
  }, [load])

  const shown = current?.items.length ?? 0
  const isRefreshing = current?.items.some(isUnfinished) ?? false

  // Each answer replaces `current`, which schedules the next refresh.
  useEffect(() => {
    if (!current || current.isLoadingMore || !isRefreshing) return
    let timer: number
    const refresh = () => {
      // Nothing is asked for while the tab is hidden.
      if (document.hidden) timer = window.setTimeout(refresh, REFRESH_MS)
      else void load(current.items.length)
    }
    timer = window.setTimeout(refresh, REFRESH_MS)
    return () => window.clearTimeout(timer)
  }, [current, isRefreshing, load])

  const loadMore = async () => {
    if (!current?.continuationToken || current.isLoadingMore) return
    const id = ++request.current
    setState({ ...current, isLoadingMore: true, error: null })
    try {
      const page = await read(filters, 1, current.continuationToken)
      if (id !== request.current) return
      const known = new Set(current.items.map((item) => item.documentId))
      setState({
        key,
        items: [...current.items, ...page.items.filter((item) => !known.has(item.documentId))],
        continuationToken: page.continuationToken,
        isLoadingMore: false,
        error: null,
      })
    } catch (reason) {
      if (id !== request.current) return
      setState({ ...current, isLoadingMore: false, error: toApiError(reason).message })
    }
  }

  return {
    documents: current?.items ?? [],
    isLoading: !current,
    isLoadingMore: current?.isLoadingMore ?? false,
    hasMore: Boolean(current?.continuationToken),
    error: current?.error ?? null,
    isRefreshing,
    loadMore,
    reload: () => void load(shown),
  }
}
