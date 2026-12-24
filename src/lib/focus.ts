// For when the element that had focus has been removed or disabled.
export function focusMainIfLost() {
  // Waits for React and dialogs to finish updating.
  setTimeout(() => {
    if (document.activeElement === document.body) document.getElementById('main')?.focus()
  }, 50)
}
