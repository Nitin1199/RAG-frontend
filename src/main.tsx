import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { AccessScreen } from '@/components/auth/AccessScreen'
import { TooltipProvider } from '@/components/ui/tooltip'
import { missingEnv } from '@/config/env'
import { AuthProvider } from '@/context/AuthProvider'
import { CurrentUserProvider } from '@/context/CurrentUserProvider'
import { ThemeProvider } from '@/context/ThemeProvider'
import { router } from '@/routes/router'
import './index.css'

const root = document.getElementById('root')
if (!root) throw new Error('Missing #root element')

createRoot(root).render(
  <StrictMode>
    <ThemeProvider>
      {missingEnv.length > 0 ? (
        <AccessScreen
          title="Configuration is missing"
          description={`Set ${missingEnv.join(', ')} in .env, then restart the dev server.`}
        />
      ) : (
        <AuthProvider onReturn={(path) => void router.navigate(path, { replace: true })}>
          <CurrentUserProvider>
            <TooltipProvider delayDuration={200}>
              <RouterProvider router={router} />
            </TooltipProvider>
          </CurrentUserProvider>
        </AuthProvider>
      )}
    </ThemeProvider>
  </StrictMode>,
)
