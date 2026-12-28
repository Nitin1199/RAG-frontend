import { BookOpen, LayoutDashboard, Settings, Tags, Users, type LucideIcon } from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
}

// Shown to administrators only. This is a convenience: the backend enforces access.
export const adminNavItems: NavItem[] = [
  { to: '/admin', label: 'Admin Dashboard', icon: LayoutDashboard },
  { to: '/admin/users', label: 'User Management', icon: Users },
  { to: '/admin/knowledge', label: 'Knowledge Base', icon: BookOpen },
  { to: '/admin/access', label: 'Units & Groups', icon: Tags },
]

export const accountNavItems: NavItem[] = [{ to: '/settings', label: 'Settings', icon: Settings }]
