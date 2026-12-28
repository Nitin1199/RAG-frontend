import type { AccessLevel, DocumentStatus, KnowledgeDocument } from '@/types/knowledge'

export const accessLevelLabels: Record<AccessLevel, string> = {
  public: 'Public',
  internal: 'Internal',
  confidential: 'Confidential',
  restricted: 'Restricted',
}

export const statusLabels: Record<DocumentStatus, string> = {
  PENDING: 'Waiting',
  PROCESSING: 'Processing',
  INDEXED: 'Indexed',
  FAILED: 'Failed',
  DELETING: 'Deleting',
  DELETED: 'Deleted',
}

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })
export const formatDate = (value: string) => dateFormat.format(new Date(value))

export const uploaderName = (document: KnowledgeDocument) => document.uploadedByName || document.uploadedBy
