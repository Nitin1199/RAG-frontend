import { cn } from 'cn'
import type { StatusEntry } from '@/types/knowledge'
import { formatDate } from './labels'
import { stepDelay, stepLabel } from './timeline'

// Every status change, oldest first.
export function StatusHistory({ entries }: { entries: StatusEntry[] }) {
  return (
    <ol className="flex flex-col divide-y rounded-xl border">
      {entries.map((entry, index) => {
        const delay = stepDelay(entries[index - 1], entry)
        return (
          <li key={`${entry.at}-${index}`} className="flex items-start gap-2 px-3 py-2 text-xs">
            <span
              aria-hidden="true"
              className={cn('mt-1 size-2 shrink-0 rounded-full', entry.status === 'FAILED' ? 'bg-destructive' : 'bg-primary')}
            />
            <div className="min-w-0 flex-1">
              <p className="font-medium">
                {stepLabel(entry)}
                <span className="ml-2 font-normal text-muted-foreground">v{entry.version}</span>
              </p>
              {entry.byName && <p className="text-muted-foreground">By {entry.byName}</p>}
              {entry.errorMessage && <p className="break-words text-destructive">{entry.errorMessage}</p>}
            </div>
            <p className="shrink-0 text-right text-muted-foreground">
              {formatDate(entry.at)}
              {delay && <span className="block">after {delay}</span>}
            </p>
          </li>
        )
      })}
    </ol>
  )
}
