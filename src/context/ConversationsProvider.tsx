import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { deleteConversation, listConversations } from '@/api/conversationApi'
import { toApiError } from '@/api/errors'
import type { ConversationSummary } from '@/types/conversation'
import { ConversationsContext, type ConversationsContextValue } from './conversationsContext'

interface ListState {
  conversations: ConversationSummary[]
  token: string | null
  isLoading: boolean
  loadError: string | null
}

export function ConversationsProvider({ children }: { children: ReactNode }) {
  const [list, setList] = useState<ListState>({ conversations: [], token: null, isLoading: true, loadError: null })
  const [isLoadingMore, setLoadingMore] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  // Keeps a slow response from bringing back a conversation deleted meanwhile.
  const deleted = useRef(new Set<string>())
  const pagesLoaded = useRef(1)

  // Fetches the newest page. Older pages already loaded stay below it.
  const reload = useCallback(async () => {
    try {
      const page = await listConversations()
      setList((current) => {
        const fresh = page.items.filter((item) => !deleted.current.has(item.id))
        const ids = new Set(fresh.map((item) => item.id))
        const older = pagesLoaded.current > 1 ? current.conversations.filter((item) => !ids.has(item.id)) : []
        return {
          conversations: [...fresh, ...older],
          token: pagesLoaded.current > 1 ? current.token : page.continuationToken,
          isLoading: false,
          loadError: null,
        }
      })
    } catch (error) {
      // A failed refresh keeps the list already on screen.
      setList((current) => ({
        ...current,
        isLoading: false,
        loadError: current.conversations.length === 0 ? toApiError(error).message : null,
      }))
    }
  }, [])

  useEffect(() => {
    void reload()
  }, [reload])

  const loadMore = useCallback(async () => {
    if (!list.token || isLoadingMore) return
    setLoadingMore(true)
    setActionError(null)
    try {
      const page = await listConversations(list.token)
      pagesLoaded.current += 1
      setList((current) => {
        const ids = new Set(current.conversations.map((item) => item.id))
        const added = page.items.filter((item) => !ids.has(item.id) && !deleted.current.has(item.id))
        return { ...current, conversations: [...current.conversations, ...added], token: page.continuationToken }
      })
    } catch (error) {
      setActionError(toApiError(error).message)
    } finally {
      setLoadingMore(false)
    }
  }, [list.token, isLoadingMore])

  const remove = useCallback(async (id: string) => {
    setActionError(null)
    try {
      await deleteConversation(id)
    } catch (error) {
      const apiError = toApiError(error)
      // Already gone (deleted elsewhere) counts as deleted.
      if (apiError.status !== 404) {
        setActionError(`Could not delete the conversation. ${apiError.message}`)
        return false
      }
    }
    deleted.current.add(id)
    setList((current) => ({ ...current, conversations: current.conversations.filter((item) => item.id !== id) }))
    return true
  }, [])

  const value = useMemo<ConversationsContextValue>(
    () => ({
      conversations: list.conversations,
      isLoading: list.isLoading,
      loadError: list.loadError,
      hasMore: list.token !== null,
      isLoadingMore,
      actionError,
      reload,
      loadMore,
      remove,
    }),
    [list, isLoadingMore, actionError, reload, loadMore, remove],
  )

  return <ConversationsContext value={value}>{children}</ConversationsContext>
}
