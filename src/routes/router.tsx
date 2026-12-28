import { createBrowserRouter, Navigate } from 'react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import { AccessCatalogPage } from '@/pages/AccessCatalogPage'
import { AdminDashboardPage } from '@/pages/AdminDashboardPage'
import { ChatPage } from '@/pages/ChatPage'
import { KnowledgeBasePage } from '@/pages/KnowledgeBasePage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { RouteErrorPage } from '@/pages/RouteErrorPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { UserManagementPage } from '@/pages/UserManagementPage'
import { RequireAdmin } from './RequireAdmin'
import { RequireAuth } from './RequireAuth'
import type { RouteHandle } from './routeHandle'

const title = (value: string): RouteHandle => ({ title: value })

export const router = createBrowserRouter([
  {
    element: <RequireAuth />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            // Page errors render inside the layout, so navigation stays usable.
            errorElement: <RouteErrorPage />,
            children: [
              { index: true, element: <Navigate to="/chat" replace /> },
              { path: 'chat', element: <ChatPage />, handle: title('Chat') },
              { path: 'chat/:conversationId', element: <ChatPage />, handle: title('Chat') },
              {
                element: <RequireAdmin />,
                children: [
                  { path: 'admin', element: <AdminDashboardPage />, handle: title('Admin Dashboard') },
                  { path: 'admin/users', element: <UserManagementPage />, handle: title('User Management') },
                  { path: 'admin/knowledge/:documentId?', element: <KnowledgeBasePage />, handle: title('Knowledge Base') },
                  { path: 'admin/access', element: <AccessCatalogPage />, handle: title('Units & Groups') },
                ],
              },
              { path: 'settings', element: <SettingsPage />, handle: title('Settings') },
              { path: '*', element: <NotFoundPage />, handle: title('Page not found') },
            ],
          },
        ],
      },
    ],
  },
])
