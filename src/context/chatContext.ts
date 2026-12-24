import { createContext } from 'react'
import type { ChatMessage } from '@/types/chat'

export interface Thread {
  messages: ChatMessage[]
  // 'not-found' also covers conversations that belong to someone else.
  load: 'loading' | 'ready' | 'error' | 'not-found'
  loadError?: string
  isResponding: boolean
  // Set when the last question got no answer.
  failure?: { question: string; message: string }
}

export interface ChatContextValue {
  threads: Readonly<Record<string, Thread>>
  // Fetches a saved conversation unless it is already held.
  open: (id: string) => void
  // Creates a conversation, starts the question in it and returns its ID.
  start: (question: string) => Promise<string>
  send: (id: string, question: string) => void
  forget: (id: string) => void
}

export const ChatContext = createContext<ChatContextValue | null>(null)
