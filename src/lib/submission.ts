// The IDs the backend gives the messages of a submission, derived from its
// idempotency key (backend utils/submission.ts). They show whether a question
// whose request failed was saved or answered.
export async function userMessageIdFor(key: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key))
  return `q-${Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')}`
}

export const replyIdFor = (userMessageId: string) => `${userMessageId}-reply`
