import { RotateCcw, TriangleAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function ChatError({ message, onRetry }: { message: string; onRetry?: (() => void) | undefined }) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3">
      <TriangleAlert className="size-4 shrink-0 text-destructive" />
      <p className="min-w-0 flex-1 text-sm break-words">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          <RotateCcw /> Retry
        </Button>
      )}
    </div>
  )
}
