import { cn } from 'cn'
import { formatDate } from './labels'
import { timeline, type Step, type TimedDocument } from './timeline'

const dots: Record<Step['state'], string> = {
  done: 'bg-primary',
  active: 'animate-pulse bg-primary/50',
  waiting: 'border border-muted-foreground/40',
  failed: 'bg-destructive',
}

// When each step of the current version happened.
export function Timeline({ document }: { document: TimedDocument }) {
  return (
    <ol className="flex flex-col gap-1 text-xs">
      {timeline(document).map((step) => (
        <li key={step.label} className="flex items-baseline gap-2">
          <span aria-hidden="true" className={cn('size-2 shrink-0 rounded-full', dots[step.state])} />
          <span className="w-28 shrink-0 font-medium">{step.label}</span>
          <span className="whitespace-nowrap text-muted-foreground">
            {step.at && formatDate(step.at)}
            {step.at && step.note ? ` (${step.note})` : step.note}
          </span>
        </li>
      ))}
    </ol>
  )
}
