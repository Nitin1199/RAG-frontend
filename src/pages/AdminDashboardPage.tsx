import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Clock, RotateCcw, UserCheck, UserX } from 'lucide-react'
import { countUsers, listUsers } from '@/api/adminApi'
import { toApiError } from '@/api/errors'
import { displayName, registeredOn } from '@/components/admin/userText'
import { PageContainer } from '@/components/common/PageContainer'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { USER_STATUSES, type AdminUser, type ListStatus } from '@/types/admin'

const cards = {
  pending: { label: 'Pending users', icon: Clock },
  active: { label: 'Active users', icon: UserCheck },
  deactivated: { label: 'Deactivated users', icon: UserX },
} satisfies Record<ListStatus, unknown>

const PENDING_PREVIEW = 5

interface Overview {
  counts: Record<ListStatus, string>
  pending: AdminUser[]
}

async function loadOverview(): Promise<Overview> {
  const [counts, pending] = await Promise.all([
    Promise.all(USER_STATUSES.map(countUsers)),
    listUsers('pending'),
  ])
  const text = counts.map(({ count, complete }) => `${count}${complete ? '' : '+'}`)
  return {
    counts: { pending: text[0] ?? '', active: text[1] ?? '', deactivated: text[2] ?? '' },
    pending: pending.items.slice(0, PENDING_PREVIEW),
  }
}

export function AdminDashboardPage() {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{ attempt: number; overview?: Overview; error?: string } | null>(null)

  useEffect(() => {
    let current = true
    loadOverview().then(
      (overview) => current && setResult({ attempt, overview }),
      (reason: unknown) => current && setResult({ attempt, error: toApiError(reason).message }),
    )
    return () => {
      current = false
    }
  }, [attempt])

  // A result from an earlier attempt counts as still loading.
  const { overview, error } = result?.attempt === attempt ? result : {}
  const retry = () => setAttempt((value) => value + 1)

  return (
    <PageContainer description="User account overview.">
      {error && (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3">
          <p className="min-w-0 flex-1 text-sm">{error}</p>
          <Button variant="outline" size="sm" onClick={retry}>
            <RotateCcw /> Try again
          </Button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {USER_STATUSES.map((status) => {
          const { label, icon: Icon } = cards[status]
          return (
            <Link
              key={status}
              to={`/admin/users?status=${status}`}
              className="rounded-xl outline-none transition-shadow hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <Card>
                <CardHeader className="flex items-center justify-between">
                  <CardTitle className="text-sm text-muted-foreground">{label}</CardTitle>
                  <Icon className="size-4 text-primary" />
                </CardHeader>
                <CardContent>
                  {overview ? (
                    <p className="text-3xl font-semibold tabular-nums">{overview.counts[status]}</p>
                  ) : error ? (
                    <p className="text-3xl font-semibold">—</p>
                  ) : (
                    <Skeleton className="h-9 w-16" />
                  )}
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>

      {overview && (
        <Card>
          <CardHeader className="flex items-center justify-between">
            <CardTitle>Waiting for approval</CardTitle>
            <Button asChild variant="outline" size="sm">
              <Link to="/admin/users?status=pending">Manage</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {overview.pending.length === 0 ? (
              <p className="text-muted-foreground">Nobody is waiting for approval.</p>
            ) : (
              <ul className="divide-y">
                {overview.pending.map((user) => (
                  <li key={user.userId} className="flex items-center justify-between gap-3 py-2">
                    <span className="min-w-0 truncate">{displayName(user)}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">{registeredOn(user)}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      )}
    </PageContainer>
  )
}
