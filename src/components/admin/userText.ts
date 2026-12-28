import type { AdminUser } from '@/types/admin'

// Profiles created without identity claims have an empty name until the user
// sets one. The email has its own line.
export const displayName = (user: AdminUser) => user.name || user.userId

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })
export const registeredOn = (user: AdminUser) => dateFormat.format(new Date(user.createdAt))
