import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { MessageSquare } from 'lucide-react'
import { toApiError } from '@/api/errors'
import { ChatEmptyState } from '@/components/chat/ChatEmptyState'
import { ChatThread } from '@/components/chat/ChatThread'
import { Composer } from '@/components/chat/Composer'
import { PageContainer } from '@/components/common/PageContainer'
import { StateMessage } from '@/components/common/StateMessage'
import { Button } from '@/components/ui/button'
import { useChat } from '@/hooks/useChat'

// Matches the number of messages the backend returns for a conversation.
const MAX_LOADED_MESSAGES = 100

function NewChat() {
  const { start } = useChat()
  const navigate = useNavigate()
  const [draft, setDraft] = useState('')
  const [pending, setPending] = useState<string | null>(null)
  const [failure, setFailure] = useState<{ question: string; message: string } | null>(null)
  const composer = useRef<HTMLTextAreaElement>(null)
  const sending = useRef(false)
  const mounted = useRef(false)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  // The conversation is only created now, so "New chat" alone saves nothing.
  const send = async (question: string) => {
    if (sending.current) return
    sending.current = true
    setDraft('')
    setFailure(null)
    setPending(question)
    try {
      const id = await start(question)
      // Do not pull the user back if they have moved on.
      if (mounted.current) void navigate(`/chat/${id}`, { replace: true })
    } catch (error) {
      setPending(null)
      setFailure({ question, message: toApiError(error).message })
    } finally {
      sending.current = false
    }
  }

  // The question stays visible if the conversation could not be created.
  const asked = pending ?? failure?.question

  return (
    <div className="flex h-full flex-col">
      <ChatThread
        messages={
          asked ? [{ id: 'pending', role: 'user', content: asked, ...(failure && { delivery: 'not-sent' as const }) }] : []
        }
        isResponding={pending !== null}
        error={failure?.message ?? null}
        onRetry={failure ? () => void send(failure.question) : undefined}
        emptyState={
          <ChatEmptyState
            onSelect={(question) => {
              setDraft(question)
              composer.current?.focus()
            }}
          />
        }
      />
      <Composer
        ref={composer}
        focusOnMount="always"
        value={draft}
        onChange={setDraft}
        onSend={(question) => void send(question)}
        isSending={pending !== null}
      />
    </div>
  )
}

function Conversation({ id }: { id: string }) {
  const { threads, open, send } = useChat()
  const [draft, setDraft] = useState('')
  const thread = threads[id]

  useEffect(() => {
    open(id)
  }, [id, open])

  if (thread?.load === 'not-found') {
    return (
      <PageContainer>
        <StateMessage
          icon={MessageSquare}
          title="Conversation not found"
          description="It may have been deleted."
          action={
            <Button asChild>
              <Link to="/chat">Start a new chat</Link>
            </Button>
          }
        />
      </PageContainer>
    )
  }

  const ready = thread?.load === 'ready'
  const failure = thread?.failure
  const loadFailed = thread?.load === 'error'

  return (
    <div className="flex h-full flex-col">
      <ChatThread
        messages={thread?.messages ?? []}
        isLoading={!thread || thread.load === 'loading'}
        isResponding={thread?.isResponding ?? false}
        error={loadFailed ? thread.loadError : failure?.message}
        onRetry={loadFailed ? () => open(id) : failure ? () => send(id, failure.question, failure.key) : undefined}
        notice={
          thread && thread.messages.length >= MAX_LOADED_MESSAGES
            ? `Only the latest ${MAX_LOADED_MESSAGES} messages are shown.`
            : undefined
        }
        emptyState={
          <p className="m-auto px-4 text-center text-sm text-muted-foreground">No messages in this conversation yet.</p>
        }
      />
      <Composer
        focusOnMount="if-lost"
        value={draft}
        onChange={setDraft}
        isSending={thread?.isResponding ?? false}
        unavailableHint={loadFailed ? 'This conversation could not be loaded.' : 'Loading conversation…'}
        {...(ready && {
          onSend: (question: string) => {
            setDraft('')
            send(id, question)
          },
        })}
      />
    </div>
  )
}

export function ChatPage() {
  const { conversationId } = useParams()
  const location = useLocation()

  // Keys reset drafts and scroll position between conversations and new chats.
  return conversationId ? <Conversation key={conversationId} id={conversationId} /> : <NewChat key={location.key} />
}
