import type { ChatMessage } from './chat'

// Mirrors an item of GET /api/conversations.
export interface ConversationSummary {
  id: string
  title: string | null
  createdAt: string
  updatedAt: string
}

// Mirrors the data of GET /api/conversations.
export interface ConversationPage {
  items: ConversationSummary[]
  continuationToken: string | null
  hasMore: boolean
}

// Mirrors the data of GET /api/conversations/:id (at most the latest 100 messages).
export interface ConversationDetail {
  id: string
  title?: string
  createdAt: string
  updatedAt: string
  messages: ChatMessage[]
}
