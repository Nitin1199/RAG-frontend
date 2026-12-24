import { lazy, Suspense } from 'react'
import { Logo } from '@/components/common/Logo'
import type { ChatMessage } from '@/types/chat'
import { SourceList } from './SourceList'

// The Markdown parser is large, so it is downloaded with the first answer.
const Markdown = lazy(() => import('./Markdown').then((module) => ({ default: module.Markdown })))

export function AssistantMessage({ message }: { message: ChatMessage }) {
  return (
    <div className="flex gap-3">
      <Logo className="size-8 rounded-lg" />
      <div className="flex min-w-0 flex-1 flex-col gap-3 pt-1">
        <span className="sr-only">Assistant: </span>
        <Suspense fallback={<p className="text-sm whitespace-pre-wrap">{message.content}</p>}>
          <Markdown>{message.content}</Markdown>
        </Suspense>
        {message.truncated && (
          <p className="text-xs text-muted-foreground">This answer was cut off at the length limit.</p>
        )}
        {message.sources && <SourceList sources={message.sources} />}
      </div>
    </div>
  )
}
