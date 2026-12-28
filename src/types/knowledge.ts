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
  processingStartedAt: string | null
  indexedAt: string | null
  errorMessage: string | null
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
