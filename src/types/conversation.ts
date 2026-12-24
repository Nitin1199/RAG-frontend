// Mirrors an item of GET /api/conversations.
export interface ConversationSummary {
  id: string
  title: string | null
  createdAt: string
  updatedAt: string
}
