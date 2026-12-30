import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { Link, MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { askQuestion } from '@/api/chatApi'
import { createConversation, getConversation } from '@/api/conversationApi'
import { ApiError } from '@/api/errors'
import { ChatProvider } from '@/context/ChatProvider'
import { ConversationsContext, type ConversationsContextValue } from '@/context/conversationsContext'
import { replyIdFor, userMessageIdFor } from '@/lib/submission'
import { ChatPage } from '@/pages/ChatPage'
import type { ChatMessage, ChatResponse } from '@/types/chat'

vi.mock('@/api/chatApi', () => ({ askQuestion: vi.fn() }))
vi.mock('@/api/conversationApi', () => ({ createConversation: vi.fn(), getConversation: vi.fn() }))

const TYPED = 'Mail jo@example.com'
const REDACTED = 'Mail [EMAIL]'
const FRIENDLY = 'Your question could not be processed. Please try again.'
const SOURCES = [{ documentId: 'd1', title: 'Leave policy', content: 'An excerpt' }]

// What the backend holds.
let server: ChatMessage[]
let nextId: number

function save(role: ChatMessage['role'], content: string, id = `server-${++nextId}`) {
  const message = { id, role, content }
  server.push(message)
  return message
}

// The backend's handling of one key: each of its messages is stored once.
async function saveQuestion(key: string, content: string) {
  const id = await userMessageIdFor(key)
  return server.find((message) => message.id === id) ?? save('user', content, id)
}

// A successful POST /api/chat that stores the question as `stored`.
const succeed =
  (stored?: string, rest: Partial<ChatResponse> = {}) =>
  async (conversationId: string, question: string, key: string): Promise<ChatResponse> => {
    const user = await saveQuestion(key, stored ?? question)
    const replyId = replyIdFor(user.id)
    const assistant = server.find((message) => message.id === replyId) ?? save('assistant', 'The answer', replyId)
    return {
      conversationId,
      question: user.content,
      userMessageId: user.id,
      assistantMessageId: assistant.id,
      answer: assistant.content,
      sources: SOURCES,
      truncated: false,
      ...rest,
    }
  }

// The key of each request, in order.
const sentKeys = () => vi.mocked(askQuestion).mock.calls.map((call) => call[2])
const serverError = (message: string, status = 503, code?: string) => new ApiError('server', message, status, [], code)
const piiError = (message = 'PII detection failed.', status = 503) =>
  serverError(message, status, 'PII_REDACTION_FAILED')
const unreachable = () => new ApiError('network', 'Could not reach the server.')

const conversations: ConversationsContextValue = {
  conversations: [],
  isLoading: false,
  loadError: null,
  hasMore: false,
  isLoadingMore: false,
  actionError: null,
  reload: async () => {},
  loadMore: async () => {},
  remove: async () => true,
}

function open(path = '/chat/c1') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <ConversationsContext value={conversations}>
        <ChatProvider>
          <Link to="/chat/c1">Back</Link>
          <Link to="/away">Away</Link>
          <Routes>
            <Route path="chat" element={<ChatPage />} />
            <Route path="chat/:conversationId" element={<ChatPage />} />
            <Route path="away" element={<p>Elsewhere</p>} />
          </Routes>
        </ChatProvider>
      </ConversationsContext>
    </MemoryRouter>,
  )
}

async function send(question: string) {
  const box = screen.getByRole('textbox', { name: 'Your question' })
  // Sending is possible once the conversation has loaded.
  await waitFor(() => expect(screen.queryByText('Loading conversation…')).toBeNull())
  fireEvent.change(box, { target: { value: question } })
  fireEvent.click(screen.getByRole('button', { name: 'Send question' }))
}

const retry = () => fireEvent.click(screen.getByRole('button', { name: /Retry/ }))

// The text of each user bubble, in order.
const questions = () =>
  screen
    .queryAllByText('You:', { selector: 'span' })
    .map((label) => label.parentElement?.textContent?.replace('You: ', ''))
const answers = () => screen.queryAllByText('Assistant:', { selector: 'span' })

beforeEach(() => {
  server = []
  nextId = 0
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  )
  vi.mocked(createConversation).mockReset().mockResolvedValue('c1')
  vi.mocked(askQuestion).mockReset().mockImplementation(succeed())
  vi.mocked(getConversation)
    .mockReset()
    .mockImplementation(async (id) => ({ id, createdAt: '', updatedAt: '', messages: structuredClone(server) }))
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('a reopened conversation', () => {
  const UNAVAILABLE = 'This answer is unavailable because it may rely on documents you can no longer access.'

  it('shows a withheld answer in its place, without sources', async () => {
    save('user', 'Leave?')
    server.push({ id: 'a1', role: 'assistant', content: 'Ten days', sources: SOURCES })
    save('user', 'Launch code?')
    save('assistant', UNAVAILABLE)
    open()

    expect(await screen.findByText(UNAVAILABLE)).toBeTruthy()
    expect(questions()).toEqual(['Leave?', 'Launch code?'])
    expect(answers()).toHaveLength(2)
    // Only the readable answer lists its source.
    expect(screen.getAllByText('Leave policy')).toHaveLength(1)
  })
})

describe('a successful question', () => {
  // The off and detect modes both return the question unchanged.
  it('is shown once, as typed, with the answer and sources', async () => {
    open()
    await send(TYPED)

    expect(await screen.findByText('The answer')).toBeTruthy()
    expect(questions()).toEqual([TYPED])
    expect(answers()).toHaveLength(1)
    expect(screen.getByText('Leave policy')).toBeTruthy()
    // Loading the conversation only: no refetch after success.
    expect(getConversation).toHaveBeenCalledTimes(1)
  })

  it('is replaced by the redacted question', async () => {
    vi.mocked(askQuestion).mockImplementation(succeed(REDACTED, { truncated: true }))
    open()
    await send(TYPED)

    expect(await screen.findByText('The answer')).toBeTruthy()
    expect(questions()).toEqual([REDACTED])
    expect(document.body.textContent).not.toContain('jo@example.com')
    expect(screen.getByText('Leave policy')).toBeTruthy()
    expect(screen.getByText('This answer was cut off at the length limit.')).toBeTruthy()
  })

  it('stays redacted and in order after leaving and reopening', async () => {
    save('user', 'Earlier [PHONE]')
    save('assistant', 'Earlier answer')
    vi.mocked(askQuestion).mockImplementation(succeed(REDACTED))
    const view = open()
    await send(TYPED)
    await screen.findByText('The answer')

    fireEvent.click(screen.getByText('Away'))
    fireEvent.click(screen.getByText('Back'))
    expect(questions()).toEqual(['Earlier [PHONE]', REDACTED])

    // As after a page reload.
    view.unmount()
    open()
    expect(await screen.findByText('The answer')).toBeTruthy()
    expect(questions()).toEqual(['Earlier [PHONE]', REDACTED])
    expect(answers()).toHaveLength(2)
  })
})

describe('a failed redaction', () => {
  // The question, a history message and the deadline all end in one of these.
  it.each([
    ['PII detection failed.', 503],
    ['PII detection failed.', 504],
    ['PII redaction failed.', 502],
  ])('"%s" (%i) is reported without an answer, and can be retried', async (message, status) => {
    vi.mocked(askQuestion).mockRejectedValueOnce(piiError(message, status))
    open()
    await send(TYPED)

    expect(await screen.findByText(FRIENDLY)).toBeTruthy()
    expect(document.body.textContent).not.toContain('PII')
    expect(screen.getByText('Not sent')).toBeTruthy()
    expect(questions()).toEqual([TYPED])
    expect(answers()).toHaveLength(0)

    vi.mocked(askQuestion).mockImplementation(succeed(REDACTED))
    retry()

    expect(await screen.findByText('The answer')).toBeTruthy()
    expect(questions()).toEqual([REDACTED])
    expect(screen.queryByText('Not sent')).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('is reported for a question that was answered earlier', async () => {
    open()
    await send(TYPED)
    await screen.findByText('The answer')
    vi.mocked(askQuestion).mockRejectedValueOnce(piiError())
    await send(TYPED)

    expect(await screen.findByText(FRIENDLY)).toBeTruthy()
    expect(questions()).toEqual([TYPED, TYPED])
    expect(answers()).toHaveLength(1)
  })

  it('is marked as not sent even if the conversation cannot be refetched', async () => {
    open()
    await waitFor(() => expect(getConversation).toHaveBeenCalled())
    vi.mocked(askQuestion).mockRejectedValueOnce(piiError('PII redaction failed.'))
    vi.mocked(getConversation).mockRejectedValueOnce(unreachable())
    await send(TYPED)

    expect(await screen.findByText(FRIENDLY)).toBeTruthy()
    expect(screen.getByText('Not sent')).toBeTruthy()
  })

  it('leaves no false success after reopening', async () => {
    vi.mocked(askQuestion).mockRejectedValueOnce(piiError())
    const view = open()
    await send(TYPED)
    await screen.findByText(FRIENDLY)

    fireEvent.click(screen.getByText('Away'))
    fireEvent.click(screen.getByText('Back'))
    expect(screen.getByText('Not sent')).toBeTruthy()
    expect(answers()).toHaveLength(0)

    view.unmount()
    open()
    expect(await screen.findByText('No messages in this conversation yet.')).toBeTruthy()
  })
})

describe('other failures', () => {
  it('show the saved, redacted question once, also while retrying', async () => {
    vi.mocked(askQuestion).mockImplementationOnce(async (_id, _question, key) => {
      await saveQuestion(key, REDACTED)
      throw serverError('Internal server error.', 500)
    })
    open()
    await send(TYPED)

    expect(await screen.findByText('Internal server error.')).toBeTruthy()
    expect(questions()).toEqual([REDACTED])
    expect(screen.queryByText('Not sent')).toBeNull()

    retry()
    await screen.findByText('The answer')
    expect(questions()).toEqual([REDACTED])
    // Retry sends what was typed, under the same key.
    expect(askQuestion).toHaveBeenLastCalledWith('c1', TYPED, sentKeys()[0])
  })

  it('show a saved answer whose response was lost', async () => {
    vi.mocked(askQuestion).mockImplementationOnce(async (id, question, key) => {
      await succeed(REDACTED)(id, question, key)
      throw unreachable()
    })
    open()
    await send(TYPED)

    expect(await screen.findByText('The answer')).toBeTruthy()
    expect(questions()).toEqual([REDACTED])
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('do not resend a question found to be answered already', async () => {
    open()
    await waitFor(() => expect(getConversation).toHaveBeenCalled())
    vi.mocked(askQuestion).mockImplementationOnce(async (id, question, key) => {
      await succeed()(id, question, key)
      throw unreachable()
    })
    vi.mocked(getConversation).mockRejectedValueOnce(unreachable())
    await send(TYPED)
    expect(await screen.findByText('Not confirmed')).toBeTruthy()

    retry()
    expect(await screen.findByText('The answer')).toBeTruthy()
    expect(askQuestion).toHaveBeenCalledTimes(1)
    expect(questions()).toEqual([TYPED])
    expect(answers()).toHaveLength(1)
  })

  it('stay unconfirmed, and send nothing, until the server can be read', async () => {
    open()
    await waitFor(() => expect(getConversation).toHaveBeenCalled())
    vi.mocked(askQuestion).mockRejectedValueOnce(unreachable())
    vi.mocked(getConversation).mockRejectedValueOnce(unreachable())
    await send(TYPED)
    expect(await screen.findByText('Not confirmed')).toBeTruthy()

    vi.mocked(getConversation).mockRejectedValueOnce(unreachable())
    retry()
    expect(await screen.findByRole('button', { name: /Retry/ })).toBeTruthy()
    expect(screen.getByText('Not confirmed')).toBeTruthy()
    expect(askQuestion).toHaveBeenCalledTimes(1)
    expect(questions()).toEqual([TYPED])

    retry()
    expect(await screen.findByText('The answer')).toBeTruthy()
    expect(questions()).toEqual([TYPED])
    expect(sentKeys()[1]).toBe(sentKeys()[0])
  })

  it('stay unconfirmed when the server has not saved it yet', async () => {
    vi.mocked(askQuestion).mockRejectedValueOnce(unreachable())
    open()
    await send(TYPED)

    expect(await screen.findByText('Not confirmed')).toBeTruthy()
  })

  it('keep one key over repeated retries, and use another for a new question', async () => {
    vi.mocked(askQuestion)
      .mockRejectedValueOnce(serverError('Internal server error.', 500))
      .mockRejectedValueOnce(serverError('Internal server error.', 500))
    open()
    await send(TYPED)
    await screen.findByText('Not sent')
    retry()
    await waitFor(() => expect(askQuestion).toHaveBeenCalledTimes(2))
    await screen.findByRole('button', { name: /Retry/ })
    retry()
    await screen.findByText('The answer')
    expect(questions()).toEqual([TYPED])

    await send(TYPED)
    await waitFor(() => expect(answers()).toHaveLength(2))
    const [first, second, third, next] = sentKeys()
    expect(first).toMatch(/^[0-9a-f-]{36}$/)
    expect([second, third]).toEqual([first, first])
    expect(next).not.toBe(first)
  })

  it('are told apart by code, not by message text', async () => {
    vi.mocked(askQuestion).mockRejectedValueOnce(serverError('PII detection failed.', 503, 'SOMETHING_ELSE'))
    open()
    await send(TYPED)

    expect(await screen.findByText('PII detection failed.')).toBeTruthy()
    expect(screen.queryByText(FRIENDLY)).toBeNull()
  })

  it('do not take an unseen earlier question for the new one', async () => {
    open()
    await waitFor(() => expect(getConversation).toHaveBeenCalled())
    vi.mocked(askQuestion).mockImplementationOnce(async (_id, question, key) => {
      await saveQuestion(key, question)
      throw unreachable()
    })
    vi.mocked(getConversation).mockRejectedValueOnce(unreachable())
    await send('First')
    await screen.findByText('Not confirmed')

    vi.mocked(askQuestion).mockRejectedValueOnce(serverError('Internal server error.', 500))
    await send('Second')

    expect(await screen.findByText('Not sent')).toBeTruthy()
    expect(questions()).toEqual(['First', 'Second'])
  })
})

describe('a new chat', () => {
  it('shows only the redacted question once answered', async () => {
    vi.mocked(askQuestion).mockImplementation(succeed(REDACTED))
    open('/chat')
    await send(TYPED)

    expect(await screen.findByText('The answer')).toBeTruthy()
    expect(questions()).toEqual([REDACTED])
  })

  it('reports a failed redaction and retries in the same conversation', async () => {
    vi.mocked(askQuestion).mockRejectedValueOnce(piiError())
    open('/chat')
    await send(TYPED)
    expect(await screen.findByText(FRIENDLY)).toBeTruthy()

    retry()
    expect(await screen.findByText('The answer')).toBeTruthy()
    expect(questions()).toEqual([TYPED])
    expect(createConversation).toHaveBeenCalledTimes(1)
  })

  it('keeps the question visible if no conversation could be created', async () => {
    vi.mocked(createConversation).mockRejectedValueOnce(unreachable())
    open('/chat')
    await send(TYPED)

    expect(await screen.findByText('Not sent')).toBeTruthy()
    expect(questions()).toEqual([TYPED])

    retry()
    expect(await screen.findByText('The answer')).toBeTruthy()
    expect(questions()).toEqual([TYPED])
  })
})
