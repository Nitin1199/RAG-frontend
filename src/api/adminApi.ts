import type {
  AccessInput,
  AccessOptions,
  AdminUserPage,
  CatalogEntry,
  CatalogEntryChanges,
  CatalogKind,
  ListStatus,
  StatusChangeResult,
} from '@/types/admin'
import type { ApiSuccess } from '@/types/api'
import { api } from './axiosInstance'

const MAX_PAGE_SIZE = 100
// A page can be empty while more users remain; this bounds how far one call reads.
const MAX_REQUESTS_PER_PAGE = 5
const MAX_REQUESTS_PER_COUNT = 20

async function requestPage(status: ListStatus, limit: number, continuationToken: string | null) {
  const { data } = await api.get<ApiSuccess<AdminUserPage>>('/api/admin/users', {
    params: { status, limit, ...(continuationToken && { continuationToken }) },
  })
  return data.data
}

// The list is finished only when the token is null.
export async function listUsers(status: ListStatus, continuationToken: string | null = null): Promise<AdminUserPage> {
  let page = await requestPage(status, 20, continuationToken)
  for (let i = 1; i < MAX_REQUESTS_PER_PAGE && page.items.length === 0 && page.continuationToken; i++) {
    page = await requestPage(status, 20, page.continuationToken)
  }
  return page
}

// There is no count endpoint, so the list is walked. `complete` is false if it was cut short.
export async function countUsers(status: ListStatus): Promise<{ count: number; complete: boolean }> {
  let count = 0
  let token: string | null = null
  for (let i = 0; i < MAX_REQUESTS_PER_COUNT; i++) {
    const page: AdminUserPage = await requestPage(status, MAX_PAGE_SIZE, token)
    count += page.items.length
    token = page.continuationToken
    if (!token) return { count, complete: true }
  }
  return { count, complete: false }
}

export async function getAccessOptions(): Promise<AccessOptions> {
  const { data } = await api.get<ApiSuccess<AccessOptions>>('/api/admin/access-options')
  return data.data
}

async function changeStatus(userId: string, action: 'activate' | 'reactivate' | 'deactivate' | 'access', body?: AccessInput) {
  const { data } = await api.patch<ApiSuccess<StatusChangeResult>>(
    `/api/admin/users/${encodeURIComponent(userId)}/${action}`,
    body,
  )
  return data.data
}

export const activateUser = (userId: string, access: AccessInput) => changeStatus(userId, 'activate', access)
export const reactivateUser = (userId: string, access: AccessInput) => changeStatus(userId, 'reactivate', access)
export const deactivateUser = (userId: string) => changeStatus(userId, 'deactivate')
export const updateUserAccess = (userId: string, access: AccessInput) => changeStatus(userId, 'access', access)

const catalogPath = (kind: CatalogKind, id?: string) =>
  `/api/admin/catalog/${kind}${id === undefined ? '' : `/${encodeURIComponent(id)}`}`

export async function listCatalog(kind: CatalogKind): Promise<CatalogEntry[]> {
  const { data } = await api.get<ApiSuccess<{ items: CatalogEntry[] }>>(catalogPath(kind))
  return data.data.items
}

export async function createCatalogEntry(kind: CatalogKind, entry: { label: string; description: string }) {
  const { data } = await api.post<ApiSuccess<CatalogEntry>>(catalogPath(kind), entry)
  return data.data
}

export async function updateCatalogEntry(kind: CatalogKind, id: string, changes: CatalogEntryChanges) {
  const { data } = await api.patch<ApiSuccess<CatalogEntry>>(catalogPath(kind, id), changes)
  return data.data
}

export async function deleteCatalogEntry(kind: CatalogKind, id: string): Promise<void> {
  await api.delete(catalogPath(kind, id))
}
