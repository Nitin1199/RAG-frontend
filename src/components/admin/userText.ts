import type { AdminUser } from '@/types/admin'

// Profiles created without identity claims have an empty name and email.
export const displayName = (user: AdminUser) => user.name || user.email || user.userId

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })
export const registeredOn = (user: AdminUser) => dateFormat.format(new Date(user.createdAt))
