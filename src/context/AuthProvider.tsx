import type { ReactNode } from 'react'
import { Auth0Provider } from '@auth0/auth0-react'
import { env } from '@/config/env'

interface AuthProviderProps {
  children: ReactNode
  onReturn: (path: string) => void
}

// Tokens stay in memory (the SDK default); nothing is written to web storage.
export function AuthProvider({ children, onReturn }: AuthProviderProps) {
  return (
    <Auth0Provider
      domain={env.auth0Domain}
      clientId={env.auth0ClientId}
      authorizationParams={{
        redirect_uri: window.location.origin,
        audience: env.auth0Audience,
        scope: 'openid profile email access:rag',
      }}
      onRedirectCallback={(appState) => onReturn(appState?.returnTo ?? '/chat')}
    >
      {children}
    </Auth0Provider>
  )
}
