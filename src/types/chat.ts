// Mirrors the source objects returned by the backend (one per retrieved chunk).
export interface MessageSource {
  documentId: string
  title: string
  content: string
  score?: number
  rerankScore?: number
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  sources?: MessageSource[]
  createdAt?: string
  // The answer was cut off at the model's output limit.
  truncated?: boolean
}

// Mirrors the data of POST /api/chat.
export interface ChatResponse {
  conversationId: string
  answer: string
  sources: MessageSource[]
  truncated: boolean
}
