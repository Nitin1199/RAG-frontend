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
import type { AccessInput, AdminUser } from '@/types/admin'
import { LIMITS, parseAccessForm } from './accessForm'
import { displayName } from './userText'

interface AccessDialogProps {
  user: AdminUser
  mode: 'activate' | 'reactivate'
  // Rejects only for errors to be shown in the form.
  onSubmit: (access: AccessInput) => Promise<void>
  onClose: () => void
  onCloseAutoFocus: (event: Event) => void
}

// Confirms activation or reactivation and collects the access to assign.
export function AccessDialog({ user, mode, onSubmit, onClose, onCloseAutoFocus }: AccessDialogProps) {
  const [businessUnit, setBusinessUnit] = useState(user.businessUnit === 'Unassigned' ? '' : user.businessUnit)
  const [isEmployee, setEmployee] = useState(false)
  const [groups, setGroups] = useState('')
  const [errors, setErrors] = useState<{ businessUnit?: string; accessGroups?: string; form?: string }>({})
  const [isSaving, setSaving] = useState(false)
  const verb = mode === 'activate' ? 'Activate' : 'Reactivate'

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const parsed = parseAccessForm(businessUnit, isEmployee, groups)
    if ('errors' in parsed) {
      setErrors(parsed.errors)
      document.getElementById(parsed.errors.businessUnit ? 'businessUnit' : 'accessGroups')?.focus()
      return
    }

    setErrors({})
    setSaving(true)
    try {
      await onSubmit(parsed.value)
    } catch (error) {
      const apiError = toApiError(error)
      setErrors({ form: apiError.fieldErrors.map((e) => `${e.field}: ${e.message}`).join(' ') || apiError.message })
      setSaving(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !isSaving && onClose()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto" onCloseAutoFocus={onCloseAutoFocus}>
        <DialogHeader>
          <DialogTitle className="break-words">
            {verb} {displayName(user)}?
          </DialogTitle>
          <DialogDescription>
            They will be able to use the assistant and read documents allowed by this access.
            {mode === 'reactivate' &&
              ' Previous access is not shown, so enter it again. Roles are reset to “user”.'}
          </DialogDescription>
        </DialogHeader>

        <form className="flex flex-col gap-4" onSubmit={(event) => void submit(event)} noValidate>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="businessUnit">Business unit</Label>
            <Input
              id="businessUnit"
              value={businessUnit}
              maxLength={LIMITS.businessUnit}
              onChange={(event) => {
                setBusinessUnit(event.target.value)
                setErrors(({ businessUnit: _cleared, ...rest }) => rest)
              }}
              aria-invalid={Boolean(errors.businessUnit)}
              aria-describedby="businessUnit-help"
              placeholder="Engineering"
            />
            <p id="businessUnit-help" className={errors.businessUnit ? 'text-xs text-destructive' : 'text-xs text-muted-foreground'}>
              {errors.businessUnit ?? 'Must match the documents exactly, including capital letters.'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              id="isEmployee"
              type="checkbox"
              className="size-4 accent-primary"
              checked={isEmployee}
              onChange={(event) => setEmployee(event.target.checked)}
            />
            <Label htmlFor="isEmployee">Employee (can read internal documents)</Label>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="accessGroups">Access groups</Label>
            <Input
              id="accessGroups"
              value={groups}
              onChange={(event) => {
                setGroups(event.target.value)
                setErrors(({ accessGroups: _cleared, ...rest }) => rest)
              }}
              aria-invalid={Boolean(errors.accessGroups)}
              aria-describedby="accessGroups-help"
              placeholder="engineering-team, ai-project"
            />
            <p id="accessGroups-help" className={errors.accessGroups ? 'text-xs text-destructive' : 'text-xs text-muted-foreground'}>
              {errors.accessGroups ?? 'Optional. Separate with commas.'}
            </p>
          </div>

          {errors.form && (
            <p role="alert" className="text-sm break-words text-destructive">
              {errors.form}
            </p>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" disabled={isSaving} onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? 'Saving…' : `${verb} user`}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
