import { useRef, useState, type FormEvent } from 'react'
import { LoaderCircle } from 'lucide-react'
import { toApiError } from '@/api/errors'
import { uploadDocumentVersion } from '@/api/knowledgeApi'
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
import type { KnowledgeDocument } from '@/types/knowledge'
import { ACCEPTED_FILES, contentTypeFor, FILE_HELP, fileError, formatFileSize } from './uploadForm'

interface NewVersionDialogProps {
  document: KnowledgeDocument
  onUploaded: () => void
  onClose: () => void
  onCloseAutoFocus: (event: Event) => void
}

export function NewVersionDialog({ document, onUploaded, onClose, onCloseAutoFocus }: NewVersionDialogProps) {
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setSaving] = useState(false)
  const sending = useRef(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (sending.current) return
    const problem = file ? fileError(file) : 'Choose a file.'
    if (problem || !file) {
      setError(problem ?? null)
      return
    }

    sending.current = true
    setError(null)
    setSaving(true)
    try {
      await uploadDocumentVersion(
        document.documentId,
        new File([file], file.name, { type: contentTypeFor(file.name) ?? file.type }),
      )
      onUploaded()
    } catch (reason) {
      const apiError = toApiError(reason)
      setError(
        apiError.kind === 'network'
          ? 'No answer from the server. Close this and check the version number before trying again.'
          : apiError.message,
      )
      setSaving(false)
      sending.current = false
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !isSaving && onClose()}>
      <DialogContent onCloseAutoFocus={onCloseAutoFocus}>
        <DialogHeader>
          <DialogTitle className="break-words">New version of {document.title}</DialogTitle>
          <DialogDescription>
            Becomes version {document.version + 1}. Title and access stay the same. Chat keeps using the current
            content until the new file is being indexed.
          </DialogDescription>
        </DialogHeader>

        <form className="flex flex-col gap-4" onSubmit={(event) => void submit(event)} noValidate>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="versionFile">File ({FILE_HELP})</Label>
            <Input
              id="versionFile"
              type="file"
              accept={ACCEPTED_FILES}
              disabled={isSaving}
              aria-invalid={Boolean(error)}
              onChange={(event) => {
                const chosen = event.target.files?.[0] ?? null
                setFile(chosen)
                setError((chosen && fileError(chosen)) || null)
              }}
            />
            {file && (
              <p className="text-xs break-all text-muted-foreground">
                {file.name} · {formatFileSize(file.size)}
              </p>
            )}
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
              {isSaving && <LoaderCircle className="animate-spin" />}
              {isSaving ? 'Uploading…' : 'Upload version'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
