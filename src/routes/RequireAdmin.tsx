import { ShieldAlert } from 'lucide-react'
import { Link, Outlet } from 'react-router'
import { PageContainer } from '@/components/common/PageContainer'
import { StateMessage } from '@/components/common/StateMessage'
import { Button } from '@/components/ui/button'
import { useCurrentUser } from '@/hooks/useCurrentUser'

export function RequireAdmin() {
  const { user } = useCurrentUser()

  if (user?.roles.includes('admin')) return <Outlet />

  return (
    <PageContainer>
      <StateMessage
        icon={ShieldAlert}
        title="Administrator access required"
        description="Your account cannot open this page."
        action={
          <Button asChild>
            <Link to="/chat">Go to chat</Link>
          </Button>
        }
      />
    </PageContainer>
  )
}
