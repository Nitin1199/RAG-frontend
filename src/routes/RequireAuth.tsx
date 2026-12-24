import { LogIn, LogOut, RotateCcw } from 'lucide-react'
import { Outlet } from 'react-router'
import { AccessScreen } from '@/components/auth/AccessScreen'
import { Button } from '@/components/ui/button'
import { useCurrentUser } from '@/hooks/useCurrentUser'

// Decides what to show for each sign-in state. The backend enforces access;
// this only explains the result.
export function RequireAuth() {
  const { status, email, errorMessage, signIn, signOut, retry } = useCurrentUser()

  const signInButton = (label: string) => (
    <Button size="lg" onClick={signIn}>
      <LogIn /> {label}
    </Button>
  )
  const signOutButton = signOut && (
    <Button size="lg" variant="outline" onClick={signOut}>
      <LogOut /> Log out
    </Button>
  )
  const retryButton = (label: string) => (
    <Button size="lg" onClick={retry}>
      <RotateCcw /> {label}
    </Button>
  )
  const account = email ? ` (${email})` : ''

  switch (status) {
    case 'ready':
      return <Outlet />
    case 'loading':
      return <AccessScreen title="Checking your access" isLoading />
    case 'signed-out':
      return (
        <AccessScreen
          title="Sign in to continue"
          description={errorMessage ?? 'Ask questions about the documents in your knowledge base.'}
        >
          {signInButton('Log in')}
        </AccessScreen>
      )
    case 'unprovisioned':
      return (
        <AccessScreen
          title="Awaiting administrator access"
          description={`Your account${account} is not active. An administrator needs to approve it, or has deactivated it.`}
        >
          {retryButton('Check again')}
          {signOutButton}
        </AccessScreen>
      )
    case 'no-permission':
      return (
        <AccessScreen
          title="Missing permission"
          description={`Your account${account} does not have permission to use this application. Ask an administrator for access, then log out and in again.`}
        >
          {signOutButton}
        </AccessScreen>
      )
    case 'session-expired':
      return (
        <AccessScreen title="Please sign in again" description="Your session has expired or could not be verified.">
          {signInButton('Sign in again')}
          {signOutButton}
        </AccessScreen>
      )
    case 'error':
      return (
        <AccessScreen title="Something went wrong" description={errorMessage}>
          {retryButton('Try again')}
          {signOutButton}
        </AccessScreen>
      )
  }
}
