import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { askQuestion } from '@/api/chatApi'
import { createConversation, getConversation } from '@/api/conversationApi'
import { toApiError, type ApiError } from '@/api/errors'
import { useConversations } from '@/hooks/useConversations'
import { replyIdFor, userMessageIdFor } from '@/lib/submission'
import type { ChatMessage } from '@/types/chat'
import { ChatContext, type ChatContextValue, type Thread } from './chatContext'

let localId = 0
const localMessage = (message: Omit<ChatMessage, 'id'>): ChatMessage => ({ ...message, id: `local-${++localId}` })

function failureText(error: ApiError) {
  if (error.code === 'PII_REDACTION_FAILED') return 'Your question could not be processed. Please try again.'
  return error.fieldErrors[0]?.message ?? error.message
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
    async (id: string, question: string, key: string) => {
      const savedId = await userMessageIdFor(key)
      const replyId = replyIdFor(savedId)
      const holds = (messages: ChatMessage[], messageId: string) =>
        messages.some((message) => message.id === messageId)
      const asking = localMessage({ role: 'user', content: question })
      // An earlier attempt of this question may have reached the server.
      const previous = store.current[id]
      const uncertain =
        previous?.failure?.key === key && previous.messages.some((message) => message.delivery === 'unconfirmed')

      update(id, ({ failure: _failure, ...thread }) => {
        const messages = thread.messages.filter((message) => !message.delivery)
        return {
          ...thread,
          messages: holds(messages, savedId) ? messages : [...messages, asking],
          isResponding: true,
        }
      })

      const show = (messages: ChatMessage[]) =>
        update(id, ({ needsSync: _needsSync, ...thread }) => ({ ...thread, messages }))
      const done = () => update(id, (thread) => ({ ...thread, isResponding: false }))
      const fail = (error: ApiError) =>
        update(id, (thread) => ({
          ...thread,
          isResponding: false,
          failure: { question, key, message: failureText(error) },
        }))
      // Marks the question as unanswered, unless the thread holds it as saved.
      const mark = (delivery: NonNullable<ChatMessage['delivery']>) =>
        update(id, (thread) => ({
          ...thread,
          messages: thread.messages.map((message) => (message.id === asking.id ? { ...message, delivery } : message)),
          ...(delivery === 'unconfirmed' && { needsSync: true }),
        }))

      // Catch up first: the answer may already be there.
      if (store.current[id]?.needsSync) {
        try {
          const { messages } = await getConversation(id)
          if (holds(messages, replyId)) {
            show(messages)
            done()
            return
          }
          show(holds(messages, savedId) ? messages : [...messages, asking])
        } catch (error) {
          mark(uncertain ? 'unconfirmed' : 'not-sent')
          fail(toApiError(error))
          return
        }
      }

      try {
        const response = await askQuestion(id, question, key)
        const { userMessageId, assistantMessageId, answer, sources, truncated } = response
        const replaced = new Set([asking.id, userMessageId, assistantMessageId])
        update(id, (thread) => ({
          ...thread,
          messages: [
            ...thread.messages.filter((message) => !replaced.has(message.id)),
            // As stored, which is redacted if the backend redacts.
            { id: userMessageId, role: 'user', content: response.question },
            { id: assistantMessageId, role: 'assistant', content: answer, sources, truncated },
          ],
          isResponding: false,
        }))
      } catch (error) {
        const apiError = toApiError(error)
        // Without a response, the server may still be working on it.
        const lost = apiError.kind === 'network'
        // The backend saves the question before answering, and may even have
        // saved an answer, so show what it actually holds before offering retry.
        const messages = await getConversation(id).then(
          (conversation) => conversation.messages,
          () => null,
        )

        if (!messages) {
          const refused = apiError.code === 'PII_REDACTION_FAILED' && !uncertain
          mark(refused ? 'not-sent' : 'unconfirmed')
          fail(apiError)
        } else if (holds(messages, replyId)) {
          show(messages)
          done()
        } else if (holds(messages, savedId)) {
          show(messages)
          fail(apiError)
        } else {
          show([...messages, asking])
          mark(lost ? 'unconfirmed' : 'not-sent')
          fail(apiError)
        }
      }
    },
    [update],
  )

  const send = useCallback(
    (id: string, question: string, key: string = crypto.randomUUID()) => {
      if (inFlight.current.has(id) || store.current[id]?.load !== 'ready') return
      inFlight.current.add(id)
      void deliver(id, question, key).finally(() => {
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
