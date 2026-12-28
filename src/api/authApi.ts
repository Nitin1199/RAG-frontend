import type { ApiSuccess } from '@/types/api'
import type { Profile, UserAccess } from '@/types/user'
import { api } from './axiosInstance'

export async function getCurrentUser(signal?: AbortSignal): Promise<UserAccess> {
  const { data } = await api.get<ApiSuccess<UserAccess>>('/api/me', signal ? { signal } : {})
  return data.data
}

export async function updateProfile(changes: Pick<Profile, 'name'>): Promise<Pick<Profile, 'name'>> {
  const { data } = await api.patch<ApiSuccess<Pick<Profile, 'name'>>>('/api/me', changes)
  return data.data
}
