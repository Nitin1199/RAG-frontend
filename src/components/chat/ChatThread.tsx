import { useEffect, useRef, type ReactNode } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import type { ChatMessage } from '@/types/chat'
import { AssistantMessage } from './AssistantMessage'
import { ChatError } from './ChatError'
import { ResponsePending } from './ResponsePending'
import { UserMessage } from './UserMessage'

interface ChatThreadProps {
  messages: ChatMessage[]
  emptyState: ReactNode
  // Loading a saved conversation.
  isLoading?: boolean
  // Waiting for an answer.
  isResponding?: boolean
  error?: string | null
  onRetry?: () => void
}

// How close to the bottom (px) still counts as "following the conversation".
const FOLLOW_THRESHOLD = 120

export function ChatThread({ messages, emptyState, isLoading, isResponding, error, onRetry }: ChatThreadProps) {
  const scroller = useRef<HTMLDivElement>(null)
  const following = useRef(true)
  const lastMessage = messages.at(-1)
  const isEmpty = messages.length === 0 && !isLoading && !isResponding && !error

  useEffect(() => {
    const element = scroller.current
    // Always show the user's own new message; otherwise do not pull them away from older text.
    if (element && !isEmpty && (following.current || lastMessage?.role === 'user')) {
      element.scrollTop = element.scrollHeight
    }
  }, [isEmpty, lastMessage?.id, lastMessage?.role, isResponding, error])

  return (
    <div
      ref={scroller}
      className="flex min-h-0 flex-1 flex-col overflow-y-auto"
      onScroll={({ currentTarget: el }) => {
        following.current = el.scrollHeight - el.scrollTop - el.clientHeight < FOLLOW_THRESHOLD
      }}
    >
      {isEmpty ? (
        emptyState
      ) : (
        <div role="log" aria-label="Conversation" className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6">
          {isLoading ? (
            <div role="status" aria-label="Loading conversation" className="flex flex-col gap-6">
              <Skeleton className="ml-auto h-10 w-2/3 rounded-2xl" />
              <Skeleton className="h-24 w-full rounded-2xl" />
            </div>
          ) : (
            messages.map((message) =>
              message.role === 'user' ? (
                <UserMessage key={message.id} content={message.content} />
              ) : (
                <AssistantMessage key={message.id} message={message} />
              ),
            )
          )}
          {isResponding && <ResponsePending />}
          {error && <ChatError message={error} onRetry={onRetry} />}
        </div>
      )}
    </div>
  )
}
