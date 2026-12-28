import type { ReactNode } from 'react'
import { Link, NavLink } from 'react-router'
import { SquarePen } from 'lucide-react'
import { cn } from 'cn'
import { Logo } from '@/components/common/Logo'
import { ConversationHistory } from '@/components/conversations/ConversationHistory'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { APP_NAME } from '@/config/app'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { accountNavItems, adminNavItems, type NavItem } from './navigation'

interface SidebarContentProps {
  collapsed?: boolean
  onNavigate?: () => void
  // Extra control in the brand row (the desktop collapse button).
  action?: ReactNode
}

function WithTooltip({ label, show, children }: { label: string; show: boolean; children: ReactNode }) {
  if (!show) return children
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  )
}

export function SidebarContent({ collapsed = false, onNavigate, action }: SidebarContentProps) {
  const { user } = useCurrentUser()
  const isAdmin = user?.roles.includes('admin') ?? false

  const renderItem = ({ to, label, icon: Icon }: NavItem) => (
    <li key={to}>
      <WithTooltip label={label} show={collapsed}>
        <NavLink
          to={to}
          // The dashboard is a prefix of the other admin pages; they keep their own sub-paths.
          end={to === '/admin'}
          onClick={onNavigate}
          aria-label={collapsed ? label : undefined}
          // A string, not NavLink's function form: the tooltip trigger would stringify a function.
          className={cn(
            'flex h-9 items-center gap-3 rounded-lg px-3 text-sm font-medium text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-sidebar-ring/50',
            'aria-[current=page]:bg-sidebar-accent aria-[current=page]:text-sidebar-accent-foreground',
            collapsed && 'justify-center px-0',
          )}
        >
          <Icon className="size-4 shrink-0" />
          {!collapsed && <span className="truncate">{label}</span>}
        </NavLink>
      </WithTooltip>
    </li>
  )

  return (
    <div className="flex h-full min-h-0 flex-col gap-4 bg-sidebar p-3 text-sidebar-foreground">
      <div className={cn('flex items-center gap-2', collapsed && 'flex-col')}>
        <Link
          to="/chat"
          onClick={onNavigate}
          className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-sidebar-ring/50"
          aria-label={APP_NAME}
        >
          <Logo />
          {!collapsed && <span className="text-sm leading-tight font-semibold">{APP_NAME}</span>}
        </Link>
        {action}
      </div>

      <WithTooltip label="New chat" show={collapsed}>
        <Button asChild size="lg" className="h-10 w-full shadow-sm">
          <Link to="/chat" onClick={onNavigate} aria-label={collapsed ? 'New chat' : undefined}>
            <SquarePen />
            {!collapsed && 'New chat'}
          </Link>
        </Button>
      </WithTooltip>

      <nav aria-label="Conversation history" className="min-h-0 flex-1 overflow-y-auto">
        {!collapsed && (
          <>
            <h2 className="px-3 pb-2 text-xs font-medium text-muted-foreground">Conversation history</h2>
            <ConversationHistory onNavigate={onNavigate} />
          </>
        )}
      </nav>

      <nav aria-label="Main" className="flex flex-col gap-3 border-t pt-3">
        {isAdmin && <ul className="flex flex-col gap-1">{adminNavItems.map(renderItem)}</ul>}
        <ul className="flex flex-col gap-1">{accountNavItems.map(renderItem)}</ul>
      </nav>
    </div>
  )
}
