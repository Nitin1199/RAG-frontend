import { useState } from 'react'
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { readPreference, writePreference } from '@/lib/preferences'
import { SidebarContent } from './SidebarContent'

// Desktop sidebar. Below the `lg` breakpoint, MobileNav is used instead.
export function Sidebar() {
  const [collapsed, setCollapsed] = useState(() => readPreference('sidebar-collapsed') === 'true')

  const toggle = () => {
    writePreference('sidebar-collapsed', String(!collapsed))
    setCollapsed(!collapsed)
  }

  const label = collapsed ? 'Expand sidebar' : 'Collapse sidebar'

  return (
    <aside
      className={cn(
        'hidden shrink-0 border-r transition-[width] duration-200 lg:block',
        collapsed ? 'w-17' : 'w-72',
      )}
    >
      <SidebarContent
        collapsed={collapsed}
        action={
          <Button variant="ghost" size="icon" onClick={toggle} aria-label={label} aria-expanded={!collapsed}>
            {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
          </Button>
        }
      />
    </aside>
  )
}
