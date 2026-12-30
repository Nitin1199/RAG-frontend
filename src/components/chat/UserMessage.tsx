import type { ChatMessage } from '@/types/chat'

const DELIVERY_LABELS = { 'not-sent': 'Not sent', unconfirmed: 'Not confirmed' }

export function UserMessage({ content, delivery }: Pick<ChatMessage, 'content' | 'delivery'>) {
  return (
    <div className="ml-auto flex max-w-[85%] flex-col items-end gap-1">
      <div className="max-w-full rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm break-words whitespace-pre-wrap text-primary-foreground shadow-xs">
        <span className="sr-only">You: </span>
        {content}
      </div>
      {delivery && <span className="text-xs text-muted-foreground">{DELIVERY_LABELS[delivery]}</span>}
    </div>
  )
}
