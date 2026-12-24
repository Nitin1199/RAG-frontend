import { LayoutDashboard, Settings, Users, type LucideIcon } from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
}

// Shown to administrators only. This is a convenience: the backend enforces access.
export const adminNavItems: NavItem[] = [
  { to: '/admin', label: 'Admin Dashboard', icon: LayoutDashboard },
  { to: '/admin/users', label: 'User Management', icon: Users },
]

export const accountNavItems: NavItem[] = [{ to: '/settings', label: 'Settings', icon: Settings }]
