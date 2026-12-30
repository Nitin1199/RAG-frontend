import { cn } from 'cn'
import type { DocumentStatus } from '@/types/knowledge'
import { statusLabels } from './labels'

const styles: Record<DocumentStatus, string> = {
  PENDING: 'bg-muted text-muted-foreground',
  PROCESSING: 'bg-accent text-accent-foreground',
  INDEXED: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  FAILED: 'bg-destructive/10 text-destructive',
  DELETING: 'bg-muted text-muted-foreground',
  DELETED: 'bg-muted text-muted-foreground line-through',
}

const badge = 'inline-block rounded-md px-1.5 py-0.5 text-xs font-medium whitespace-nowrap'

// For an earlier version that was indexed, but whose chunks are gone.
export function ReplacedBadge() {
  return <span className={cn(badge, 'bg-muted text-muted-foreground')}>Replaced</span>
}

export function StatusBadge({ status }: { status: DocumentStatus }) {
  return (
    <span className={cn(badge, styles[status])}>
      {statusLabels[status]}
    </span>
  )
}
