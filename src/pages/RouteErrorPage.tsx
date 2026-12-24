import { TriangleAlert } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { StateMessage } from '@/components/common/StateMessage'
import { Button } from '@/components/ui/button'

// Route error boundary. Error details are not shown to the user.
export function RouteErrorPage() {
  return (
    <PageContainer>
      <StateMessage
        icon={TriangleAlert}
        title="Something went wrong"
        description="This page could not be displayed. Reloading usually helps."
        action={<Button onClick={() => window.location.reload()}>Reload</Button>}
      />
    </PageContainer>
  )
}
