import type { DocumentStatus } from '../../types/knowledge'

export interface Step {
  label: string
  state: 'done' | 'active' | 'waiting' | 'failed'
  // Null when the step has not happened, or its time was not recorded.
  at: string | null
  // Shown in place of a time, or after it.
  note?: string
}

export interface TimedDocument {
  status: DocumentStatus
  versionUploadedAt: string
  queuedAt: string | null
  indexingStartedAt: string | null
  indexedAt: string | null
  failedAt: string | null
  deletedAt: string | null
}

export function formatDuration(from: string, to: string): string {
  const seconds = Math.max(0, Math.round((Date.parse(to) - Date.parse(from)) / 1000))
  if (seconds < 60) return `${seconds}s`
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${seconds % 60}s`
  return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`
}

const done = (label: string, at: string | null, note?: string): Step => ({
  label,
  state: 'done',
  at,
  ...(note ? { note } : at ? {} : { note: 'Not recorded' }),
})

export function timeline(document: TimedDocument): Step[] {
  const { status, queuedAt, indexingStartedAt: started, indexedAt, failedAt } = document
  const steps = [done('Uploaded', document.versionUploadedAt)]
  if (queuedAt) steps.push(done('Reindex requested', queuedAt))

  if (status === 'PENDING') {
    steps.push({ label: 'Indexing started', state: 'active', at: null, note: 'Waiting for the worker' })
    steps.push({ label: 'Indexed', state: 'waiting', at: null, note: 'Not yet' })
    return steps
  }

  const queued = queuedAt ?? document.versionUploadedAt
  steps.push(done('Indexing started', started, started ? `waited ${formatDuration(queued, started)}` : undefined))

  const took = (end: string | null) => (started && end ? `took ${formatDuration(started, end)}` : undefined)

  if (status === 'PROCESSING') {
    steps.push({ label: 'Indexed', state: 'active', at: null, note: 'In progress' })
  } else if (status === 'FAILED' || (failedAt && !indexedAt)) {
    steps.push({ ...done('Failed', failedAt, took(failedAt)), state: 'failed' })
  } else if (indexedAt || status === 'INDEXED') {
    steps.push(done('Indexed', indexedAt, took(indexedAt)))
  }

  if (status === 'DELETING') steps.push({ label: 'Deleted', state: 'active', at: null, note: 'Not finished' })
  if (status === 'DELETED') steps.push(done('Deleted', document.deletedAt))
  return steps
}

// The backend enforces these; this only says why a button is off.
export const canProcessAgain = (status: DocumentStatus) => status === 'INDEXED' || status === 'FAILED'
export const canDelete = (status: DocumentStatus) => status !== 'PROCESSING' && status !== 'DELETED'

export function unavailableReason(status: DocumentStatus): string | undefined {
  if (status === 'PENDING') return 'New version and reindex are available once processing has finished.'
  if (status === 'PROCESSING') return 'Actions are available once processing has finished.'
  if (status === 'DELETING') return 'Deleting did not finish. Delete again to complete it.'
  if (status === 'DELETED') return 'This document has been deleted.'
  return undefined
}
