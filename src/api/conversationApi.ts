import type { ApiSuccess } from '@/types/api'
import type { ConversationDetail, ConversationPage } from '@/types/conversation'
import { api } from './axiosInstance'

// The backend takes the owner from the access token; no user ID is ever sent.
export const PAGE_SIZE = 20

export async function listConversations(continuationToken?: string): Promise<ConversationPage> {
  const { data } = await api.get<ApiSuccess<ConversationPage>>('/api/conversations', {
    params: { limit: PAGE_SIZE, ...(continuationToken && { continuationToken }) },
  })
  return data.data
}

export async function createConversation(): Promise<string> {
  const { data } = await api.post<ApiSuccess<{ conversationId: string }>>('/api/conversations')
  return data.data.conversationId
}

export async function getConversation(id: string): Promise<ConversationDetail> {
  const { data } = await api.get<ApiSuccess<ConversationDetail>>(`/api/conversations/${encodeURIComponent(id)}`)
  return data.data
}

export async function deleteConversation(id: string): Promise<void> {
  await api.delete(`/api/conversations/${encodeURIComponent(id)}`)
}
