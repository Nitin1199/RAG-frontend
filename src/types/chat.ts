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
  // Set only on a question shown locally that got no answer: 'not-sent' was not
  // saved, 'unconfirmed' may have been, because the server could not be asked.
  delivery?: 'not-sent' | 'unconfirmed'
}

// Mirrors the data of POST /api/chat.
export interface ChatResponse {
  conversationId: string
  // As stored: redacted when the backend redacts PII.
  question: string
  userMessageId: string
  assistantMessageId: string
  answer: string
  sources: MessageSource[]
  truncated: boolean
}
