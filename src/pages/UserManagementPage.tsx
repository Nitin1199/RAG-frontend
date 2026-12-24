import { useSearchParams } from 'react-router'
import { UserStatusList } from '@/components/admin/UserStatusList'
import { PageContainer } from '@/components/common/PageContainer'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { USER_STATUSES, type ListStatus } from '@/types/admin'

const labels: Record<ListStatus, string> = { pending: 'Pending', active: 'Active', deactivated: 'Deactivated' }

export function UserManagementPage() {
  const [params, setParams] = useSearchParams()
  const status = USER_STATUSES.find((value) => value === params.get('status')) ?? 'pending'

  return (
    <PageContainer description="Approve, deactivate and reactivate accounts.">
      <Tabs value={status} onValueChange={(value) => setParams({ status: value }, { replace: true })}>
        <TabsList aria-label="Account status">
          {USER_STATUSES.map((value) => (
            <TabsTrigger key={value} value={value} className="text-muted-foreground data-active:text-foreground">
              {labels[value]}
            </TabsTrigger>
          ))}
        </TabsList>
        {/* Only the selected tab is mounted, so each visit loads fresh data. */}
        {USER_STATUSES.map((value) => (
          <TabsContent key={value} value={value}>
            <UserStatusList status={value} />
          </TabsContent>
        ))}
      </Tabs>
    </PageContainer>
  )
}
