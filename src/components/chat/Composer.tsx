import { useEffect, useRef, type KeyboardEvent, type Ref } from 'react'
import { ArrowUp, LoaderCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

// Matches the backend's chat validator.
const MAX_QUESTION_LENGTH = 2000

interface ComposerProps {
  value: string
  onChange: (value: string) => void
  // Omitted while sending is not possible.
  onSend?: (question: string) => void
  // Blocks a second submission while one is in progress.
  isSending?: boolean
  // Explains why there is no onSend.
  unavailableHint?: string
  ref?: Ref<HTMLTextAreaElement>
  // 'if-lost' leaves focus alone when the user has it somewhere.
  focusOnMount?: 'always' | 'if-lost'
}

export function Composer({ value, onChange, onSend, isSending = false, unavailableHint, ref, focusOnMount }: ComposerProps) {
  const form = useRef<HTMLFormElement>(null)

  useEffect(() => {
    // Not on touch screens, where focusing opens the keyboard.
    if (!focusOnMount || !window.matchMedia('(pointer: fine)').matches) return
    if (focusOnMount === 'if-lost' && document.activeElement !== document.body) return
    form.current?.querySelector('textarea')?.focus()
  }, [focusOnMount])

  const question = value.trim()
  const canSend = Boolean(onSend) && !isSending && question.length > 0

  const send = () => {
    if (canSend) onSend?.(question)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    // Shift+Enter adds a line. Enter during IME composition only confirms the text.
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
    event.preventDefault()
    send()
  }

  return (
    <form
      ref={form}
      className="mx-auto w-full max-w-3xl px-4 pb-4"
      onSubmit={(event) => {
        event.preventDefault()
        send()
        // The send button is disabled now, which would drop keyboard focus.
        form.current?.querySelector('textarea')?.focus()
      }}
    >
      <div className="flex items-end gap-2 rounded-2xl border bg-card p-2 shadow-md focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30">
        <Textarea
          ref={ref}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          maxLength={MAX_QUESTION_LENGTH}
          rows={1}
          aria-label="Your question"
          placeholder="Ask a question…"
          className="max-h-40 min-h-9 resize-none border-0 bg-transparent shadow-none focus-visible:ring-0 dark:bg-transparent"
        />
        <Button type="submit" size="icon-lg" disabled={!canSend} aria-label={isSending ? 'Sending question' : 'Send question'}>
          {isSending ? <LoaderCircle className="animate-spin" /> : <ArrowUp />}
        </Button>
      </div>
      <div className="flex justify-between gap-3 px-2 pt-2 text-xs text-muted-foreground">
        {onSend ? (
          // Keyboard shortcuts are not useful on small touch screens.
          <span className="invisible sm:visible">Enter to send, Shift+Enter for a new line.</span>
        ) : (
          <span>{unavailableHint}</span>
        )}
        <span className="shrink-0 tabular-nums">
          {value.length}/{MAX_QUESTION_LENGTH}
        </span>
      </div>
    </form>
  )
}
