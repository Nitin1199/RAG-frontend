import { useContext } from 'react'
import { ConversationsContext } from '@/context/conversationsContext'

export function useConversations() {
  const context = useContext(ConversationsContext)
  if (!context) throw new Error('useConversations must be used inside ConversationsProvider')
  return context
}
