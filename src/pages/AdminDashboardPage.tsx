import { Clock, UserCheck, UserX } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const overview = [
  { label: 'Pending users', icon: Clock },
  { label: 'Active users', icon: UserCheck },
  { label: 'Deactivated users', icon: UserX },
]

export function AdminDashboardPage() {
  return (
    <PageContainer description="User account overview.">
      <div className="grid gap-4 sm:grid-cols-3">
        {overview.map(({ label, icon: Icon }) => (
          <Card key={label}>
            <CardHeader className="flex items-center justify-between">
              <CardTitle className="text-sm text-muted-foreground">{label}</CardTitle>
              <Icon className="size-4 text-primary" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold">
                <span aria-hidden="true">—</span>
                <span className="sr-only">Not available</span>
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </PageContainer>
  )
}
