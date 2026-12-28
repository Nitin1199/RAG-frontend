import { useState, type FormEvent } from 'react'
import { toApiError } from '@/api/errors'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { CatalogEntry } from '@/types/admin'

interface CatalogEntryDialogProps {
  // Absent when creating.
  entry: CatalogEntry | null
  // "business unit" or "access group".
  noun: string
  // Rejects with the error to show in the form.
  onSubmit: (values: { label: string; description: string }) => Promise<void>
  onClose: () => void
  onCloseAutoFocus: (event: Event) => void
}

export function CatalogEntryDialog({ entry, noun, onSubmit, onClose, onCloseAutoFocus }: CatalogEntryDialogProps) {
  const [label, setLabel] = useState(entry?.label ?? '')
  const [description, setDescription] = useState(entry?.description ?? '')
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setSaving] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!label.trim()) {
      setError('Enter a name.')
      document.getElementById('catalogLabel')?.focus()
      return
    }

    setError(null)
    setSaving(true)
    try {
      await onSubmit({ label: label.trim(), description: description.trim() })
    } catch (reason) {
      const apiError = toApiError(reason)
      setError(apiError.fieldErrors.map((e) => e.message).join(' ') || apiError.message)
      setSaving(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !isSaving && onClose()}>
      <DialogContent onCloseAutoFocus={onCloseAutoFocus}>
        <DialogHeader>
          <DialogTitle>{entry ? `Edit ${noun}` : `New ${noun}`}</DialogTitle>
          <DialogDescription>
            {entry
              ? 'Renaming does not change who has access.'
              : 'It can be assigned to users as soon as it is saved.'}
          </DialogDescription>
        </DialogHeader>

        <form className="flex flex-col gap-4" onSubmit={(event) => void submit(event)} noValidate>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="catalogLabel">Name</Label>
            <Input
              id="catalogLabel"
              value={label}
              maxLength={100}
              disabled={isSaving}
              onChange={(event) => setLabel(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="catalogDescription">Description (optional)</Label>
            <Textarea
              id="catalogDescription"
              value={description}
              maxLength={500}
              disabled={isSaving}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>

          {error && (
            <p role="alert" className="text-sm break-words text-destructive">
              {error}
            </p>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" disabled={isSaving} onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? 'Saving…' : 'Save'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
