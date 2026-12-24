import { useState } from 'react'
import { NavLink } from 'react-router'
import { MessagesSquare, Trash2 } from 'lucide-react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useReturnFocus } from '@/hooks/useReturnFocus'
import type { ConversationSummary } from '@/types/conversation'

interface ConversationListProps {
  conversations: ConversationSummary[]
  isLoading?: boolean
  error?: string | null
  onRetry?: () => void
  hasMore?: boolean
  isLoadingMore?: boolean
  onLoadMore?: () => void
  // Delete actions are shown only when a handler is given. The backend has no rename.
  onDelete?: (id: string) => void
  onNavigate?: (() => void) | undefined
}

const dateFormat = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' })

const titleOf = (conversation: ConversationSummary) => conversation.title ?? 'Untitled conversation'

export function ConversationList({
  conversations,
  isLoading = false,
  error,
  onRetry,
  hasMore = false,
  isLoadingMore = false,
  onLoadMore,
  onDelete,
  onNavigate,
}: ConversationListProps) {
  const [pendingDelete, setPendingDelete] = useState<ConversationSummary | null>(null)
  const focus = useReturnFocus()

  if (isLoading) {
    return (
      <div role="status" aria-label="Loading conversations" className="flex flex-col gap-2 px-1">
        {[0, 1, 2, 3].map((row) => (
          <Skeleton key={row} className="h-10 w-full rounded-lg" />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div role="alert" className="flex flex-col items-center gap-2 rounded-xl border border-dashed px-3 py-5 text-center">
        <p className="text-xs text-destructive">{error}</p>
        {onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry}>
            Try again
          </Button>
        )}
      </div>
    )
  }

  if (conversations.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed px-3 py-6 text-center">
        <MessagesSquare className="size-5 text-muted-foreground" />
        <p className="text-xs text-muted-foreground">No conversations yet.</p>
      </div>
    )
  }

  return (
    <>
      <ul className="flex flex-col gap-0.5">
        {conversations.map((conversation) => (
          <li
            key={conversation.id}
            className="group flex items-center rounded-lg transition-colors hover:bg-muted has-aria-[current=page]:bg-sidebar-accent has-aria-[current=page]:text-sidebar-accent-foreground"
          >
            <NavLink
              to={`/chat/${conversation.id}`}
              onClick={onNavigate}
              title={titleOf(conversation)}
              className="flex min-w-0 flex-1 flex-col rounded-lg px-3 py-1.5 outline-none focus-visible:ring-3 focus-visible:ring-sidebar-ring/50"
            >
              <span className="truncate text-sm">{titleOf(conversation)}</span>
              <time dateTime={conversation.updatedAt} className="text-xs text-muted-foreground">
                {dateFormat.format(new Date(conversation.updatedAt))}
              </time>
            </NavLink>
            {onDelete && (
              // Always visible on touch screens; on desktop it appears on hover or focus.
              <Button
                variant="ghost"
                size="icon-sm"
                className="mr-1 shrink-0 text-muted-foreground hover:text-destructive focus-visible:opacity-100 lg:opacity-0 lg:group-hover:opacity-100"
                aria-label={`Delete conversation: ${titleOf(conversation)}`}
                onClick={() => {
                  focus.remember()
                  setPendingDelete(conversation)
                }}
              >
                <Trash2 />
              </Button>
            )}
          </li>
        ))}
      </ul>

      {hasMore && onLoadMore && (
        <Button variant="ghost" size="sm" className="mt-2 w-full" disabled={isLoadingMore} onClick={onLoadMore}>
          {isLoadingMore ? 'Loading…' : 'Load more'}
        </Button>
      )}

      <AlertDialog open={pendingDelete !== null} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <AlertDialogContent onCloseAutoFocus={focus.onCloseAutoFocus}>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete conversation?</AlertDialogTitle>
            <AlertDialogDescription className="break-words">
              “{pendingDelete && titleOf(pendingDelete)}” and its messages will be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                if (pendingDelete) onDelete?.(pendingDelete.id)
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
