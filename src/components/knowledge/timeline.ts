import type { DocumentStatus, StatusEntry } from '../../types/knowledge'

export function formatDuration(from: string, to: string): string {
  const seconds = Math.max(0, Math.round((Date.parse(to) - Date.parse(from)) / 1000))
  if (seconds < 60) return `${seconds}s`
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${seconds % 60}s`
  return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`
}

const pendingLabels = {
  uploaded: 'Uploaded',
  'new-version': 'New version uploaded',
  reindex: 'Reindex requested',
  released: 'Returned to the queue',
}

const labels: Record<Exclude<DocumentStatus, 'PENDING'>, string> = {
  PROCESSING: 'Indexing started',
  INDEXED: 'Indexed',
  FAILED: 'Failed',
  DELETING: 'Delete requested',
  DELETED: 'Deleted',
}

export const stepLabel = ({ status, event }: Pick<StatusEntry, 'status' | 'event'>) =>
  status === 'PENDING' ? pendingLabels[event ?? 'uploaded'] : labels[status]

// How long after the step before. Not shown before a request by a person, which
// can come at any time.
export function stepDelay(previous: StatusEntry | undefined, entry: StatusEntry): string | undefined {
  if (!previous || previous.version !== entry.version) return undefined
  if (entry.status === 'PENDING' || entry.status === 'DELETING') return undefined
  return formatDuration(previous.at, entry.at)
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
