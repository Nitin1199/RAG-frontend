export const ACCESS_LEVELS = ['public', 'internal', 'confidential', 'restricted'] as const
export type AccessLevel = (typeof ACCESS_LEVELS)[number]

export const DOCUMENT_STATUSES = ['PENDING', 'PROCESSING', 'INDEXED', 'FAILED', 'DELETING', 'DELETED'] as const
export type DocumentStatus = (typeof DOCUMENT_STATUSES)[number]

// Mirrors the data of POST /api/admin/knowledge-documents.
export interface UploadedDocument {
  documentId: string
  title: string
  businessUnit: string
  accessLevel: AccessLevel
  status: DocumentStatus
  version: number
  chunkCount: number
}

// An item of GET /api/admin/knowledge-documents.
export interface KnowledgeDocument extends UploadedDocument {
  // When the current status began.
  statusSince: string
  description: string
  originalFileName: string
  fileSizeBytes: number
  accessGroups: string[]
  // Display names. `businessUnit` and `accessGroups` hold permanent IDs.
  businessUnitLabel: string
  accessGroupLabels: string[]
  uploadedBy: string
  // Empty if the uploader has no saved name.
  uploadedByName: string
  createdAt: string
  updatedAt: string
  versionUploadedAt: string
  // Set when processing again was asked for.
  queuedAt: string | null
  indexingStartedAt: string | null
  processingStartedAt: string | null
  indexedAt: string | null
  failedAt: string | null
  deletedAt: string | null
  errorMessage: string | null
  // The version chat answers from, or null if none is in the search index.
  searchableVersion: number | null
}

export interface DocumentVersion {
  version: number
  originalFileName: string
  fileSizeBytes: number
  uploadedBy: string
  uploadedByName: string
  uploadedAt: string
  status: DocumentStatus
  chunkCount: number
  indexingStartedAt: string | null
  indexedAt: string | null
  failedAt: string | null
  errorMessage: string | null
}

// One status change.
export interface StatusEntry {
  status: DocumentStatus
  at: string
  version: number
  // Why the document became PENDING.
  event: 'uploaded' | 'new-version' | 'reindex' | 'released' | null
  // Empty for the background worker.
  byName: string
  errorMessage: string | null
}

// Data of GET /api/admin/knowledge-documents/:documentId.
export interface KnowledgeDocumentDetail extends KnowledgeDocument {
  // Oldest first.
  statusHistory: StatusEntry[]
  previousVersions: DocumentVersion[]
}

export interface DocumentFilters {
  search?: string
  businessUnit?: string
  accessLevel?: AccessLevel
  status?: DocumentStatus
}

// A page can be short or empty while more remain: only a null token ends the list.
export interface DocumentPage {
  items: KnowledgeDocument[]
  continuationToken: string | null
}
