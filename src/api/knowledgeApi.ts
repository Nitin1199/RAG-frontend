import type { ApiSuccess } from '@/types/api'
import type {
  AccessLevel,
  DocumentFilters,
  DocumentPage,
  KnowledgeDocumentDetail,
  UploadedDocument,
} from '@/types/knowledge'
import { api } from './axiosInstance'

// Longer than usual: the server stores the file before it answers.
const UPLOAD_TIMEOUT_MS = 120_000

export interface DocumentUpload {
  file: File
  title: string
  description: string
  businessUnit: string
  accessLevel: AccessLevel
  accessGroups: string[]
}

export async function uploadKnowledgeDocument(upload: DocumentUpload): Promise<UploadedDocument> {
  const body = new FormData()
  body.append('title', upload.title)
  body.append('description', upload.description)
  body.append('businessUnit', upload.businessUnit)
  body.append('accessLevel', upload.accessLevel)
  body.append('accessGroups', JSON.stringify(upload.accessGroups))
  body.append('file', upload.file)

  // No Content-Type here: the browser adds it, with the multipart boundary.
  const { data } = await api.post<ApiSuccess<UploadedDocument>>('/api/admin/knowledge-documents', body, {
    timeout: UPLOAD_TIMEOUT_MS,
  })
  return data.data
}

export async function listKnowledgeDocuments(
  filters: DocumentFilters,
  limit: number,
  continuationToken: string | null,
): Promise<DocumentPage> {
  const { data } = await api.get<ApiSuccess<DocumentPage>>('/api/admin/knowledge-documents', {
    params: { ...filters, limit, ...(continuationToken && { continuationToken }) },
  })
  return data.data
}

const documentPath = (documentId: string) => `/api/admin/knowledge-documents/${encodeURIComponent(documentId)}`

export async function getKnowledgeDocument(documentId: string): Promise<KnowledgeDocumentDetail> {
  const { data } = await api.get<ApiSuccess<KnowledgeDocumentDetail>>(documentPath(documentId))
  return data.data
}

export async function reindexKnowledgeDocument(documentId: string): Promise<void> {
  await api.post(`${documentPath(documentId)}/reindex`)
}

export async function uploadDocumentVersion(documentId: string, file: File): Promise<void> {
  const body = new FormData()
  body.append('file', file)
  await api.post(`${documentPath(documentId)}/versions`, body, { timeout: UPLOAD_TIMEOUT_MS })
}

// Removing chunks can be retried by the server, so this can take a while.
export async function deleteKnowledgeDocument(documentId: string): Promise<void> {
  await api.delete(documentPath(documentId), { timeout: UPLOAD_TIMEOUT_MS })
}
