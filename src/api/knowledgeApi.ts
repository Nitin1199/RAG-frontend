import type { ApiSuccess } from '@/types/api'
import type { AccessLevel, DocumentFilters, DocumentPage, UploadedDocument } from '@/types/knowledge'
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
