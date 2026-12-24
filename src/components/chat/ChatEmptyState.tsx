import { Logo } from '@/components/common/Logo'
import { sampleQuestions } from './sampleQuestions'

export function ChatEmptyState({ onSelect }: { onSelect: (question: string) => void }) {
  return (
    <div className="m-auto flex w-full max-w-3xl flex-col items-center gap-6 px-4 py-8 text-center">
      <Logo className="size-14 rounded-2xl" />
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">What would you like to know?</h2>
        <p className="text-muted-foreground">Ask a question about the documents in your knowledge base.</p>
      </div>
      <ul className="grid w-full gap-3 sm:grid-cols-2">
        {sampleQuestions.map(({ icon: Icon, text }) => (
          <li key={text}>
            <button
              type="button"
              onClick={() => onSelect(text)}
              className="flex h-full w-full items-start gap-3 rounded-2xl border bg-card p-4 text-left text-sm shadow-xs outline-none transition hover:border-primary/40 hover:bg-accent/40 hover:shadow-md active:translate-y-px focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <Icon className="mt-0.5 size-4 shrink-0 text-primary" />
              {text}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
