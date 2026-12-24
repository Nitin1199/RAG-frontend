import { createContext } from 'react'
import type { ConversationSummary } from '@/types/conversation'

export interface ConversationsContextValue {
  conversations: ConversationSummary[]
  // First load.
  isLoading: boolean
  loadError: string | null
  hasMore: boolean
  isLoadingMore: boolean
  // A failed "load more" or delete; the list itself is still usable.
  actionError: string | null
  reload: () => Promise<void>
  loadMore: () => Promise<void>
  // Resolves to true once the conversation no longer exists.
  remove: (id: string) => Promise<boolean>
}

export const ConversationsContext = createContext<ConversationsContextValue | null>(null)
