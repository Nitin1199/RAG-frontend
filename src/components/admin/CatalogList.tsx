import { useState } from 'react'
import { Copy, Plus, Tags, TriangleAlert } from 'lucide-react'
import { toast } from 'sonner'
import { createCatalogEntry, deleteCatalogEntry, updateCatalogEntry } from '@/api/adminApi'
import { toApiError } from '@/api/errors'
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
import { useReturnFocus } from '@/hooks/useReturnFocus'
import type { CatalogEntry, CatalogKind } from '@/types/admin'
import { CatalogEntryDialog } from './CatalogEntryDialog'
import { useCatalog } from './useCatalog'

const nouns: Record<CatalogKind, string> = { 'business-units': 'business unit', 'access-groups': 'access group' }

async function copyId(id: string) {
  try {
    await navigator.clipboard.writeText(id)
    toast.success('ID copied.')
  } catch {
    toast.error('Could not copy the ID.')
  }
}

export function CatalogList({ kind }: { kind: CatalogKind }) {
  const { entries, error, reload, retry } = useCatalog(kind)
  // `entry: null` creates a new one.
  const [editing, setEditing] = useState<{ entry: CatalogEntry | null } | null>(null)
  const [deleting, setDeleting] = useState<CatalogEntry | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [isBusy, setBusy] = useState(false)
  const focus = useReturnFocus()
  const noun = nouns[kind]

  const openEditor = (entry: CatalogEntry | null) => {
    focus.remember()
    setEditing({ entry })
  }

  const openDelete = (entry: CatalogEntry) => {
    focus.remember()
    setDeleteError(null)
    setDeleting(entry)
  }

  const save = async (values: { label: string; description: string }) => {
    if (editing?.entry) await updateCatalogEntry(kind, editing.entry.id, values)
    else await createCatalogEntry(kind, values)
    setEditing(null)
    toast.success(`${values.label} was saved.`)
    reload()
  }

  const toggleActive = async (entry: CatalogEntry) => {
    setBusy(true)
    try {
      await updateCatalogEntry(kind, entry.id, { isActive: !entry.isActive })
      toast.success(`${entry.label} was ${entry.isActive ? 'deactivated' : 'activated'}.`)
    } catch (reason) {
      toast.error(`${entry.label}: ${toApiError(reason).message}`)
    } finally {
      setBusy(false)
      reload()
    }
  }

  const remove = async (entry: CatalogEntry) => {
    setBusy(true)
    setDeleteError(null)
    try {
      await deleteCatalogEntry(kind, entry.id)
      setDeleting(null)
      toast.success(`${entry.label} was deleted.`)
      reload()
    } catch (reason) {
      // Stays open: the reason says why it is still in use.
      setDeleteError(toApiError(reason).message)
    } finally {
      setBusy(false)
    }
  }

  if (error) {
    return (
      <StateMessage
        icon={TriangleAlert}
        title={`Could not load ${noun}s`}
        description={error}
        action={<Button onClick={retry}>Try again</Button>}
      />
    )
  }

  if (!entries) {
    return (
      <div role="status" aria-label={`Loading ${noun}s`} className="flex flex-col gap-2">
        {[0, 1, 2].map((row) => (
          <Skeleton key={row} className="h-20 w-full rounded-xl" />
        ))}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <Button size="lg" className="self-end" onClick={() => openEditor(null)}>
        <Plus /> New {noun}
      </Button>

      {entries.length === 0 ? (
        <StateMessage icon={Tags} title={`No ${noun}s yet`} description="Add one to assign it to users." />
      ) : (
        <ul className="flex flex-col divide-y overflow-hidden rounded-xl border bg-card">
          {entries.map((entry) => (
            <li key={entry.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:gap-4">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium" title={entry.label}>
                  {entry.label}
                  {!entry.isActive && (
                    <span className="ml-2 rounded-md bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">Inactive</span>
                  )}
                </p>
                {entry.description && <p className="text-sm break-words text-muted-foreground">{entry.description}</p>}
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  <span className="truncate">ID: {entry.id}</span>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label={`Copy the ID of ${entry.label}`}
                    onClick={() => void copyId(entry.id)}
                  >
                    <Copy />
                  </Button>
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <Button variant="outline" disabled={isBusy} onClick={() => openEditor(entry)}>
                  Edit
                </Button>
                <Button variant="outline" disabled={isBusy} onClick={() => void toggleActive(entry)}>
                  {entry.isActive ? 'Deactivate' : 'Activate'}
                </Button>
                <Button variant="destructive" disabled={isBusy} onClick={() => openDelete(entry)}>
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <CatalogEntryDialog
          entry={editing.entry}
          noun={noun}
          onSubmit={save}
          onClose={() => setEditing(null)}
          onCloseAutoFocus={focus.onCloseAutoFocus}
        />
      )}

      <AlertDialog open={deleting !== null} onOpenChange={(open) => !open && !isBusy && setDeleting(null)}>
        <AlertDialogContent onCloseAutoFocus={focus.onCloseAutoFocus}>
          <AlertDialogHeader>
            <AlertDialogTitle className="break-words">Delete {deleting?.label}?</AlertDialogTitle>
            <AlertDialogDescription>
              This cannot be undone. A {noun} that is in use cannot be deleted; deactivate it instead.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {deleteError && (
            <p role="alert" className="text-sm break-words text-destructive">
              {deleteError}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isBusy}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={isBusy}
              onClick={(event) => {
                // Keeps the dialog open until the server has answered.
                event.preventDefault()
                if (deleting) void remove(deleting)
              }}
            >
              {isBusy ? 'Deleting…' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
