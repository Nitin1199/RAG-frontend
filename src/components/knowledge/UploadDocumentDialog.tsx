import { useRef, useState, type FormEvent } from 'react'
import { LoaderCircle } from 'lucide-react'
import { toApiError, type ApiError } from '@/api/errors'
import { uploadKnowledgeDocument } from '@/api/knowledgeApi'
import { AccessSelect } from '@/components/admin/AccessSelect'
import { useAccessOptions } from '@/components/admin/useAccessOptions'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ACCESS_LEVELS, type AccessLevel, type UploadedDocument } from '@/types/knowledge'
import { accessLevelLabels } from './labels'
import {
  ACCEPTED_FILES,
  contentTypeFor,
  FILE_HELP,
  fileError,
  formatFileSize,
  MAX_DESCRIPTION_LENGTH,
  MAX_TITLE_LENGTH,
  needsGroups,
  uploadErrors,
  type UploadErrors,
} from './uploadForm'

interface UploadDocumentDialogProps {
  onUploaded: (document: UploadedDocument) => void
  onClose: () => void
  onCloseAutoFocus: (event: Event) => void
}

type FormErrors = UploadErrors & { form?: string }

const FIELDS = ['file', 'title', 'description', 'businessUnit', 'accessLevel', 'accessGroups'] as const

// Puts the backend's field errors (such as `body.title`) under their fields.
function serverErrors(error: ApiError): FormErrors {
  if (error.kind === 'network') {
    return {
      form: 'No answer from the server. The document may still have been saved, so uploading again could create a duplicate.',
    }
  }
  if (error.status === 500) return { form: 'The server could not save the document. Try again later.' }

  const errors: FormErrors = {}
  const other: string[] = []
  for (const { field, message } of error.fieldErrors) {
    const name = FIELDS.find((value) => value === field.split('.')[1])
    if (name) errors[name] = message
    else other.push(message)
  }
  if (other.length > 0) errors.form = other.join(' ')
  else if (Object.keys(errors).length === 0) errors.form = error.message
  return errors
}

export function UploadDocumentDialog({ onUploaded, onClose, onCloseAutoFocus }: UploadDocumentDialogProps) {
  const { options, error: optionsError, retry } = useAccessOptions()
  const [file, setFile] = useState<File | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [businessUnit, setBusinessUnit] = useState('')
  const [accessLevel, setAccessLevel] = useState<AccessLevel | ''>('')
  const [groups, setGroups] = useState<string[]>([])
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSaving, setSaving] = useState(false)
  // Blocks a second submit before the disabled button has rendered.
  const sending = useRef(false)

  const units = options?.businessUnits ?? []
  const groupOptions = options?.accessGroups ?? []
  const unitLabel = units.find((unit) => unit.id === businessUnit)?.label ?? ''
  const groupLabels = groups.map((id) => groupOptions.find((group) => group.id === id)?.label ?? id)
  const placeholder = options ? undefined : optionsError ? 'Unavailable' : 'Loading…'

  const clear = (field: keyof FormErrors) =>
    setErrors(({ [field]: _cleared, form: _form, ...rest }) => rest)

  const describe = (field: 'file' | 'title' | 'description') =>
    errors[field] && (
      <p id={`${field}-error`} className="text-xs text-destructive">
        {errors[field]}
      </p>
    )

  const invalid = (field: 'file' | 'title' | 'description') => ({
    'aria-invalid': Boolean(errors[field]),
    'aria-describedby': errors[field] ? `${field}-error` : undefined,
  })

  const chooseFile = (chosen: File | null) => {
    setFile(chosen)
    clear('file')
    const problem = chosen ? fileError(chosen) : undefined
    if (problem) setErrors((current) => ({ ...current, file: problem }))
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (sending.current) return

    const found = uploadErrors({ file, title, description, businessUnit, accessLevel, accessGroups: groups })
    const first = FIELDS.find((field) => found[field])
    if (first || !file || !accessLevel) {
      setErrors(found)
      if (first) document.getElementById(first)?.focus()
      return
    }

    sending.current = true
    setErrors({})
    setSaving(true)
    try {
      const saved = await uploadKnowledgeDocument({
        file: new File([file], file.name, { type: contentTypeFor(file.name) ?? file.type }),
        title: title.trim(),
        description: description.trim(),
        businessUnit,
        accessLevel,
        accessGroups: groups,
      })
      onUploaded(saved)
    } catch (error) {
      setErrors(serverErrors(toApiError(error)))
      setSaving(false)
      sending.current = false
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !isSaving && onClose()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto" onCloseAutoFocus={onCloseAutoFocus}>
        <DialogHeader>
          <DialogTitle>Upload document</DialogTitle>
          <DialogDescription>Accepts {FILE_HELP}. It is processed after the upload.</DialogDescription>
        </DialogHeader>

        <form className="flex flex-col gap-4" onSubmit={(event) => void submit(event)} noValidate>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="file">File</Label>
            <Input
              id="file"
              type="file"
              accept={ACCEPTED_FILES}
              disabled={isSaving}
              onChange={(event) => chooseFile(event.target.files?.[0] ?? null)}
              {...invalid('file')}
            />
            {file && (
              <p className="text-xs break-all text-muted-foreground">
                {file.name} · {formatFileSize(file.size)}
              </p>
            )}
            {describe('file')}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={title}
              maxLength={MAX_TITLE_LENGTH}
              disabled={isSaving}
              onChange={(event) => {
                setTitle(event.target.value)
                clear('title')
              }}
              {...invalid('title')}
            />
            {describe('title')}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="description">Description (optional)</Label>
            <Textarea
              id="description"
              value={description}
              maxLength={MAX_DESCRIPTION_LENGTH}
              disabled={isSaving}
              onChange={(event) => {
                setDescription(event.target.value)
                clear('description')
              }}
              {...invalid('description')}
            />
            {describe('description')}
          </div>

          <AccessSelect
            id="businessUnit"
            label="Business unit"
            value={unitLabel}
            placeholder={placeholder ?? 'Select a business unit'}
            help={
              options && units.length === 0
                ? 'There are no active business units. Add one under Units & Groups.'
                : 'The unit whose people can read this document.'
            }
            error={errors.businessUnit}
            disabled={units.length === 0 || isSaving}
          >
            <DropdownMenuRadioGroup
              value={businessUnit}
              onValueChange={(value) => {
                setBusinessUnit(value)
                clear('businessUnit')
              }}
            >
              {units.map((unit) => (
                <DropdownMenuRadioItem key={unit.id} value={unit.id}>
                  {unit.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </AccessSelect>

          <AccessSelect
            id="accessLevel"
            label="Access level"
            value={accessLevel ? accessLevelLabels[accessLevel] : ''}
            placeholder="Select an access level"
            help="Confidential and restricted documents need an access group."
            error={errors.accessLevel}
            disabled={isSaving}
          >
            <DropdownMenuRadioGroup
              value={accessLevel}
              onValueChange={(value) => {
                setAccessLevel(value as AccessLevel)
                clear('accessLevel')
                clear('accessGroups')
              }}
            >
              {ACCESS_LEVELS.map((level) => (
                <DropdownMenuRadioItem key={level} value={level}>
                  {accessLevelLabels[level]}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </AccessSelect>

          <AccessSelect
            id="accessGroups"
            label="Access groups"
            value={groupLabels.join(', ')}
            placeholder={placeholder ?? 'None selected'}
            help={
              options && groupOptions.length === 0
                ? 'There are no active access groups. Add one under Units & Groups.'
                : needsGroups(accessLevel)
                  ? 'Required. Select at least one.'
                  : 'Optional. Select any number.'
            }
            error={errors.accessGroups}
            disabled={groupOptions.length === 0 || isSaving}
          >
            {groupOptions.map((group) => (
              <DropdownMenuCheckboxItem
                key={group.id}
                checked={groups.includes(group.id)}
                onCheckedChange={(checked) => {
                  setGroups((current) => (checked ? [...current, group.id] : current.filter((id) => id !== group.id)))
                  clear('accessGroups')
                }}
                // Keeps the menu open so that several can be chosen.
                onSelect={(event) => event.preventDefault()}
              >
                {group.label}
              </DropdownMenuCheckboxItem>
            ))}
          </AccessSelect>

          {optionsError && (
            <div role="alert" className="flex items-center justify-between gap-2">
              <p className="text-sm break-words text-destructive">Could not load the lists: {optionsError}</p>
              <Button type="button" variant="outline" onClick={retry}>
                Try again
              </Button>
            </div>
          )}

          {errors.form && (
            <p role="alert" className="text-sm break-words text-destructive">
              {errors.form}
            </p>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" disabled={isSaving} onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving || !options}>
              {isSaving && <LoaderCircle className="animate-spin" />}
              {isSaving ? 'Uploading…' : 'Upload'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
