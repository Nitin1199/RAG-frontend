import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

interface StateMessageProps {
  icon: LucideIcon
  title: string
  description: string
  action?: ReactNode
}

// Shared empty, error and not-available state.
export function StateMessage({ icon: Icon, title, description, action }: StateMessageProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed bg-card px-6 py-14 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
        <Icon className="size-5" />
      </span>
      <h2 className="text-base font-semibold">{title}</h2>
      <p className="max-w-md text-sm text-muted-foreground">{description}</p>
      {action}
    </div>
  )
}
