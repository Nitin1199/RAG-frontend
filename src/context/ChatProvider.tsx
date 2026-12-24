import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { askQuestion } from '@/api/chatApi'
import { createConversation, getConversation } from '@/api/conversationApi'
import { toApiError, type ApiError } from '@/api/errors'
import { useConversations } from '@/hooks/useConversations'
import type { ChatMessage } from '@/types/chat'
import { ChatContext, type ChatContextValue, type Thread } from './chatContext'

let localId = 0
const localMessage = (message: Omit<ChatMessage, 'id'>): ChatMessage => ({ ...message, id: `local-${++localId}` })

function failureText(error: ApiError, saved: boolean) {
  const detail = error.fieldErrors[0]?.message ?? error.message
  return saved ? `${detail} Your question was saved, so retrying adds it again.` : detail
}

// Chat state lives above the pages, so an answer still arrives (and a second
// send stays blocked) if the user looks elsewhere while waiting.
export function ChatProvider({ children }: { children: ReactNode }) {
  const { reload: reloadList } = useConversations()
  // The ref is the current value for async code; the state triggers rendering.
  const store = useRef<Record<string, Thread>>({})
  const [threads, setThreads] = useState<Record<string, Thread>>({})
  const inFlight = useRef(new Set<string>())

  const put = useCallback((id: string, thread: Thread | null) => {
    const { [id]: _previous, ...rest } = store.current
    store.current = thread ? { ...rest, [id]: thread } : rest
    setThreads(store.current)
  }, [])

  // Does nothing if the conversation was deleted meanwhile.
  const update = useCallback(
    (id: string, change: (thread: Thread) => Thread) => {
      const thread = store.current[id]
      if (thread) put(id, change(thread))
    },
    [put],
  )

  const open = useCallback(
    (id: string) => {
      const existing = store.current[id]
      if (existing && existing.load !== 'error') return
      put(id, { messages: [], load: 'loading', isResponding: false })
      getConversation(id).then(
        ({ messages }) => update(id, (thread) => ({ ...thread, messages, load: 'ready' })),
        (error: unknown) => {
          const apiError = toApiError(error)
          // 400 is a malformed ID in the address bar.
          const missing = apiError.status === 404 || apiError.status === 400
          update(id, (thread) => ({ ...thread, load: missing ? 'not-found' : 'error', loadError: apiError.message }))
        },
      )
    },
    [put, update],
  )

  const deliver = useCallback(
    async (id: string, question: string) => {
      const before = new Set(store.current[id]?.messages.map((message) => message.id))
      update(id, ({ failure: _failure, ...thread }) => ({
        ...thread,
        messages: [...thread.messages, localMessage({ role: 'user', content: question })],
        isResponding: true,
      }))

      try {
        const { answer, sources, truncated } = await askQuestion(id, question)
        update(id, (thread) => ({
          ...thread,
          messages: [...thread.messages, localMessage({ role: 'assistant', content: answer, sources, truncated })],
          isResponding: false,
        }))
      } catch (error) {
        const apiError = toApiError(error)
        // The backend saves the question before answering, and may even have
        // saved an answer, so show what it actually holds before offering retry.
        const messages = await getConversation(id).then(
          (conversation) => conversation.messages,
          () => null,
        )
        const added = messages?.filter((message) => !before.has(message.id)) ?? []
        const asked = added.findLastIndex((message) => message.role === 'user' && message.content === question)
        const answered = asked >= 0 && added.slice(asked + 1).some((message) => message.role === 'assistant')

        update(id, (thread) => ({
          ...thread,
          messages: messages ?? thread.messages,
          isResponding: false,
          ...(!answered && { failure: { question, message: failureText(apiError, asked >= 0) } }),
        }))
      }
    },
    [update],
  )

  const send = useCallback(
    (id: string, question: string) => {
      if (inFlight.current.has(id) || store.current[id]?.load !== 'ready') return
      inFlight.current.add(id)
      void deliver(id, question).finally(() => {
        inFlight.current.delete(id)
        // Picks up the new title and order.
        void reloadList()
      })
    },
    [deliver, reloadList],
  )

  const start = useCallback(
    async (question: string) => {
      const id = await createConversation()
      put(id, { messages: [], load: 'ready', isResponding: false })
      send(id, question)
      return id
    },
    [put, send],
  )

  const forget = useCallback((id: string) => put(id, null), [put])

  const value = useMemo<ChatContextValue>(
    () => ({ threads, open, start, send, forget }),
    [threads, open, start, send, forget],
  )

  return <ChatContext value={value}>{children}</ChatContext>
}
