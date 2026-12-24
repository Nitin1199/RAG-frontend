import type { ApiSuccess } from '@/types/api'
import type { ChatResponse } from '@/types/chat'
import { api } from './axiosInstance'

// Retrieval plus generation can take much longer than other requests.
const CHAT_TIMEOUT_MS = 120_000

export async function askQuestion(conversationId: string, question: string): Promise<ChatResponse> {
  const { data } = await api.post<ApiSuccess<ChatResponse>>(
    '/api/chat',
    { conversationId, question },
    { timeout: CHAT_TIMEOUT_MS },
  )
  return data.data
}
