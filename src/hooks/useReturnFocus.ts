import { useRef } from 'react'

// Dialogs opened from state have no trigger for Radix to return focus to.
export function useReturnFocus() {
  const origin = useRef<Element | null>(null)

  return {
    remember: () => {
      origin.current = document.activeElement
    },
    onCloseAutoFocus: (event: Event) => {
      event.preventDefault()
      const target = origin.current
      if (target instanceof HTMLElement && target.isConnected) target.focus()
      else document.getElementById('main')?.focus()
    },
  }
}
