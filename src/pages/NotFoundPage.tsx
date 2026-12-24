import { Link } from 'react-router'
import { SearchX } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { StateMessage } from '@/components/common/StateMessage'
import { Button } from '@/components/ui/button'

export function NotFoundPage() {
  return (
    <PageContainer>
      <StateMessage
        icon={SearchX}
        title="Page not found"
        description="The page you are looking for does not exist."
        action={
          <Button asChild>
            <Link to="/chat">Go to chat</Link>
          </Button>
        }
      />
    </PageContainer>
  )
}
