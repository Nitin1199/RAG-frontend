import { useRef, useState } from 'react'
import { useLocation, useParams } from 'react-router'
import { MessageSquare } from 'lucide-react'
import { ChatEmptyState } from '@/components/chat/ChatEmptyState'
import { ChatThread } from '@/components/chat/ChatThread'
import { Composer } from '@/components/chat/Composer'
import { PageContainer } from '@/components/common/PageContainer'
import { StateMessage } from '@/components/common/StateMessage'

function NewChat() {
  const [draft, setDraft] = useState('')
  const composer = useRef<HTMLTextAreaElement>(null)

  return (
    <div className="flex h-full flex-col">
      {/* No messages until the chat API is connected. */}
      <ChatThread
        messages={[]}
        emptyState={
          <ChatEmptyState
            onSelect={(question) => {
              setDraft(question)
              composer.current?.focus()
            }}
          />
        }
      />
      <Composer ref={composer} value={draft} onChange={setDraft} />
    </div>
  )
}

export function ChatPage() {
  const { conversationId } = useParams()
  const location = useLocation()

  if (conversationId) {
    return (
      <PageContainer>
        <StateMessage
          icon={MessageSquare}
          title="Conversation unavailable"
          description="This conversation cannot be loaded right now."
        />
      </PageContainer>
    )
  }

  // A new key on every navigation makes "New chat" clear the draft.
  return <NewChat key={location.key} />
}
