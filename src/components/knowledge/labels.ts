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

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'medium' })
export const formatDate = (value: string) => dateFormat.format(new Date(value))

export const uploaderName = ({ uploadedByName, uploadedBy }: { uploadedByName: string; uploadedBy: string }) =>
  uploadedByName || uploadedBy

export function searchableText(document: KnowledgeDocument): string | undefined {
  if (document.status === 'INDEXED') return undefined
  if (document.searchableVersion === null) return undefined
  return document.searchableVersion === document.version
    ? 'The earlier index is still searchable.'
    : `Version ${document.searchableVersion} is still searchable.`
}
