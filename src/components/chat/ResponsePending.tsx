import { Logo } from '@/components/common/Logo'

export function ResponsePending() {
  return (
    <div role="status" className="flex items-center gap-3">
      <Logo className="size-8 rounded-lg" />
      <span className="flex gap-1" aria-hidden="true">
        {['', '[animation-delay:150ms]', '[animation-delay:300ms]'].map((delay) => (
          <span key={delay} className={`size-2 animate-bounce rounded-full bg-primary/60 ${delay}`} />
        ))}
      </span>
      <span className="sr-only">Waiting for the answer</span>
    </div>
  )
}
