import { useEffect } from 'react'
import { Outlet, useMatches } from 'react-router'
import { Toaster } from '@/components/common/Toaster'
import { APP_NAME } from '@/config/app'
import { ChatProvider } from '@/context/ChatProvider'
import { ConversationsProvider } from '@/context/ConversationsProvider'
import type { RouteHandle } from '@/routes/routeHandle'
import { Header } from './Header'
import { Sidebar } from './Sidebar'

export function AppLayout() {
  const matches = useMatches()
  const handle = matches.at(-1)?.handle as RouteHandle | undefined
  const title = handle?.title ?? APP_NAME

  useEffect(() => {
    document.title = title === APP_NAME ? APP_NAME : `${title} · ${APP_NAME}`
  }, [title])

  return (
    <ConversationsProvider>
      <ChatProvider>
        <Toaster />
        <div className="flex h-dvh overflow-hidden">
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
          >
            Skip to content
          </a>
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <Header title={title} />
            <main id="main" tabIndex={-1} className="min-h-0 flex-1 overflow-y-auto outline-none">
              <Outlet />
            </main>
          </div>
        </div>
      </ChatProvider>
    </ConversationsProvider>
  )
}
