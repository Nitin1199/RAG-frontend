import { Sparkles } from 'lucide-react'
import { cn } from 'cn'

export function Logo({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex size-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-violet-600 text-white shadow-sm',
        className,
      )}
    >
      <Sparkles className="size-1/2" />
    </span>
  )
}
