import { Users } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { StateMessage } from '@/components/common/StateMessage'

export function UserManagementPage() {
  return (
    <PageContainer description="Approve, deactivate and reactivate accounts.">
      <StateMessage
        icon={Users}
        title="No users to show"
        description="User accounts are not available right now."
      />
    </PageContainer>
  )
}
