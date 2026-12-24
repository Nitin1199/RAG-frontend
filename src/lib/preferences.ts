// Non-sensitive UI preferences only. Never store tokens or user data here.
type PreferenceKey = 'theme' | 'sidebar-collapsed'

export function readPreference(key: PreferenceKey): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function writePreference(key: PreferenceKey, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Storage can be unavailable (private mode). The preference is then per page load.
  }
}
