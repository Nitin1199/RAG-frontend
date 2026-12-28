import { useState } from 'react'
import { LoaderCircle, TriangleAlert, Users } from 'lucide-react'
import { toast } from 'sonner'
import { activateUser, deactivateUser, reactivateUser, updateUserAccess } from '@/api/adminApi'
import { toApiError, type ApiError } from '@/api/errors'
import { StateMessage } from '@/components/common/StateMessage'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { useReturnFocus } from '@/hooks/useReturnFocus'
import { focusMainIfLost } from '@/lib/focus'
import type { AccessInput, AdminUser, ListStatus, StatusChangeResult } from '@/types/admin'
import { AccessDialog } from './AccessDialog'
import { useUserList } from './useUserList'
import { displayName, registeredOn } from './userText'

const emptyText: Record<ListStatus, string> = {
  pending: 'Nobody is waiting for approval.',
  active: 'There are no active users.',
  deactivated: 'No accounts have been deactivated.',
}

// The list on screen is out of date for these.
const isStale = (error: ApiError) => error.status === 404 || error.status === 409

export function UserStatusList({ status }: { status: ListStatus }) {
  const { user: me, retry: reloadMe } = useCurrentUser()
  const list = useUserList(status)
  const [editing, setEditing] = useState<AdminUser | null>(null)
  const [deactivating, setDeactivating] = useState<AdminUser | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const focus = useReturnFocus()

  const openDialog = (show: (user: AdminUser) => void, user: AdminUser) => {
    focus.remember()
    show(user)
  }

  const warnIfUnaudited = (result: StatusChangeResult) => {
    if (!result.auditRecorded) {
      toast.warning('The change was made, but its audit entry is not written yet. The server will retry.')
    }
  }

  const succeeded = (user: AdminUser, result: StatusChangeResult, done: string) => {
    list.drop(user.userId)
    focusMainIfLost()
    toast.success(`${displayName(user)} was ${done}.`)
    warnIfUnaudited(result)
  }

  const failed = (user: AdminUser, error: ApiError) => {
    toast.error(`${displayName(user)}: ${error.message}`)
    if (isStale(error)) list.reload()
  }

  const grant = async (user: AdminUser, access: AccessInput) => {
    const reactivate = status === 'deactivated'
    try {
      if (status === 'active') {
        const result = await updateUserAccess(user.userId, access)
        setEditing(null)
        list.update(result)
        toast.success(`Access for ${displayName(user)} was updated.`)
        warnIfUnaudited(result)
        // Own access is also held by the signed-in user's context.
        if (user.userId === me?.userId) reloadMe()
        return
      }
      const result = await (reactivate ? reactivateUser : activateUser)(user.userId, access)
      setEditing(null)
      succeeded(user, result, reactivate ? 'reactivated' : 'activated')
    } catch (error) {
      const apiError = toApiError(error)
      // Input problems stay in the form; anything else closes it.
      if (apiError.status === 400) throw apiError
      setEditing(null)
      failed(user, apiError)
    }
  }

  const deactivate = async (user: AdminUser) => {
    setBusyId(user.userId)
    try {
      succeeded(user, await deactivateUser(user.userId), 'deactivated')
    } catch (error) {
      failed(user, toApiError(error))
    } finally {
      setBusyId(null)
    }
  }

  if (list.isLoading) {
    return (
      <div role="status" aria-label="Loading users" className="flex flex-col gap-2">
        {[0, 1, 2].map((row) => (
          <Skeleton key={row} className="h-20 w-full rounded-xl" />
        ))}
      </div>
    )
  }

  if (list.error && list.users.length === 0) {
    return (
      <StateMessage
        icon={TriangleAlert}
        title="Could not load users"
        description={list.error}
        action={<Button onClick={list.reload}>Try again</Button>}
      />
    )
  }

  const actionFor = (user: AdminUser) => {
    if (status !== 'active') {
      return (
        <Button size="lg" onClick={() => openDialog(setEditing, user)}>
          {status === 'pending' ? 'Activate' : 'Reactivate'}
        </Button>
      )
    }
    // The backend refuses both of these.
    const reason =
      user.userId === me?.userId ? 'Your own account' : user.roles.includes('admin') ? 'Administrator' : null
    const busy = busyId === user.userId
    return (
      <div className="flex flex-wrap items-center gap-2">
        <Button size="lg" variant="outline" disabled={busyId !== null} onClick={() => openDialog(setEditing, user)}>
          Edit access
        </Button>
        {reason ? (
          <span className="text-xs text-muted-foreground">{reason}: cannot deactivate</span>
        ) : (
          <Button size="lg" variant="destructive" disabled={busyId !== null} onClick={() => openDialog(setDeactivating, user)}>
            {busy && <LoaderCircle className="animate-spin" />}
            Deactivate
          </Button>
        )}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {list.users.length === 0 ? (
        <StateMessage
          icon={Users}
          title="No users to show"
          description={list.hasMore ? 'None found so far. Load more to keep looking.' : emptyText[status]}
        />
      ) : (
        <ul className="flex flex-col divide-y overflow-hidden rounded-xl border bg-card">
          {list.users.map((user) => (
            <li key={user.userId} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:gap-4">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium" title={displayName(user)}>
                  {displayName(user)}
                  {user.roles.includes('admin') && (
                    <span className="ml-2 rounded-md bg-accent px-1.5 py-0.5 text-xs text-accent-foreground">Admin</span>
                  )}
                </p>
                <p className="truncate text-sm text-muted-foreground">{user.email || 'No email on record'}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {user.businessUnitLabel} · Registered {registeredOn(user)}
                </p>
              </div>
              <div className="shrink-0">{actionFor(user)}</div>
            </li>
          ))}
        </ul>
      )}

      {list.error && (
        <p role="alert" className="text-sm text-destructive">
          {list.error}
        </p>
      )}
      {list.hasMore && (
        <Button variant="outline" className="self-center" disabled={list.isLoadingMore} onClick={() => void list.loadMore()}>
          {list.isLoadingMore ? 'Loading…' : 'Load more'}
        </Button>
      )}

      {editing && (
        <AccessDialog
          user={editing}
          mode={status === 'deactivated' ? 'reactivate' : status === 'active' ? 'edit' : 'activate'}
          onSubmit={(access) => grant(editing, access)}
          onClose={() => setEditing(null)}
          onCloseAutoFocus={focus.onCloseAutoFocus}
        />
      )}

      <AlertDialog open={deactivating !== null} onOpenChange={(open) => !open && setDeactivating(null)}>
        <AlertDialogContent onCloseAutoFocus={focus.onCloseAutoFocus}>
          <AlertDialogHeader>
            <AlertDialogTitle className="break-words">
              Deactivate {deactivating && displayName(deactivating)}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              They lose access from their next request. You can reactivate the account later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                if (deactivating) void deactivate(deactivating)
              }}
            >
              Deactivate user
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
