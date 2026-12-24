import type { ApiSuccess } from '@/types/api'
import type { UserAccess } from '@/types/user'
import { api } from './axiosInstance'

export async function getCurrentUser(signal?: AbortSignal): Promise<UserAccess> {
  const { data } = await api.get<ApiSuccess<UserAccess>>('/api/me', signal ? { signal } : {})
  return data.data
}
