import { useNavigate } from 'react-router'
import { useChat } from '@/hooks/useChat'
import { useConversations } from '@/hooks/useConversations'
import { focusMainIfLost } from '@/lib/focus'
import { ConversationList } from './ConversationList'

// Connects the list to the saved conversations.
export function ConversationHistory({ onNavigate }: { onNavigate?: (() => void) | undefined }) {
  const { conversations, isLoading, loadError, hasMore, isLoadingMore, actionError, reload, loadMore, remove } =
    useConversations()
  const { forget } = useChat()
  const navigate = useNavigate()

  const handleDelete = async (id: string) => {
    if (!(await remove(id))) return
    forget(id)
    focusMainIfLost()
    // Leave the page of a conversation that no longer exists.
    if (window.location.pathname === `/chat/${id}`) void navigate('/chat')
  }

  return (
    <>
      <ConversationList
        conversations={conversations}
        isLoading={isLoading}
        error={loadError}
        onRetry={() => void reload()}
        hasMore={hasMore}
        isLoadingMore={isLoadingMore}
        onLoadMore={() => void loadMore()}
        onDelete={(id) => void handleDelete(id)}
        onNavigate={onNavigate}
      />
      {actionError && (
        <p role="alert" className="px-3 pt-2 text-xs text-destructive">
          {actionError}
        </p>
      )}
    </>
  )
}
