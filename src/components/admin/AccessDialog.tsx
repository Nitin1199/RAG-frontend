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
import {
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from '@/components/ui/dropdown-menu'
import { Label } from '@/components/ui/label'
import type { AccessInput, AccessOption, AdminUser } from '@/types/admin'
import { parseAccessForm } from './accessForm'
import { AccessSelect } from './AccessSelect'
import { useAccessOptions } from './useAccessOptions'
import { displayName } from './userText'

interface AccessDialogProps {
  user: AdminUser
  mode: 'activate' | 'reactivate' | 'edit'
  // Rejects only for errors to be shown in the form.
  onSubmit: (access: AccessInput) => Promise<void>
  onClose: () => void
  onCloseAutoFocus: (event: Event) => void
}

const titles = { activate: 'Activate', reactivate: 'Reactivate', edit: 'Edit access for' }
const submitLabels = { activate: 'Activate user', reactivate: 'Reactivate user', edit: 'Save access' }

// Adds the values the user already holds that can no longer be newly assigned,
// so that editing does not silently remove them.
function withHeld(options: AccessOption[], held: string[], labels: string[]): AccessOption[] {
  const missing = held
    .map((id, index) => ({ id, label: `${labels[index] ?? id} (inactive)` }))
    .filter(({ id }) => !options.some((option) => option.id === id))
  return [...options, ...missing]
}

// Collects the access to assign on activation, reactivation or a later edit.
export function AccessDialog({ user, mode, onSubmit, onClose, onCloseAutoFocus }: AccessDialogProps) {
  const { options, error: optionsError, retry } = useAccessOptions()
  const [selectedUnit, setBusinessUnit] = useState(user.businessUnit)
  const isEdit = mode === 'edit'
  const [isEmployee, setEmployee] = useState(isEdit && user.isEmployee)
  const [groups, setGroups] = useState<string[]>(isEdit ? user.accessGroups : [])
  const [errors, setErrors] = useState<{ businessUnit?: string; accessGroups?: string; form?: string }>({})
  const [isSaving, setSaving] = useState(false)
  const unitOptions =
    options && isEdit
      ? withHeld(options.businessUnits, [user.businessUnit], [user.businessUnitLabel])
      : (options?.businessUnits ?? [])
  const groupOptions =
    options && isEdit
      ? withHeld(options.accessGroups, user.accessGroups, user.accessGroupLabels)
      : (options?.accessGroups ?? [])
  // The user's current unit counts only if it can still be chosen.
  const selected = unitOptions.find((option) => option.id === selectedUnit)
  const businessUnit = selected?.id ?? ''
  const groupText = groups.map((id) => groupOptions.find((option) => option.id === id)?.label ?? id).join(', ')
  const placeholder = options ? undefined : optionsError ? 'Unavailable' : 'Loading…'

  const toggleGroup = (group: string, checked: boolean) => {
    setGroups((current) => (checked ? [...current, group] : current.filter((value) => value !== group)))
    setErrors(({ accessGroups: _cleared, ...rest }) => rest)
  }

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
            {titles[mode]} {displayName(user)}
            {!isEdit && '?'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'The new access applies from their next request.'
              : 'They will be able to use the assistant and read documents allowed by this access.'}
            {mode === 'reactivate' &&
              ' Previous access is not shown, so enter it again. Roles are reset to “user”.'}
          </DialogDescription>
        </DialogHeader>

        <form className="flex flex-col gap-4" onSubmit={(event) => void submit(event)} noValidate>
          <AccessSelect
            id="businessUnit"
            label="Business unit"
            value={selected?.label ?? ''}
            placeholder={placeholder ?? 'Select a business unit'}
            help={
              options && unitOptions.length === 0
                ? 'There are no active business units. Add one under Units & Groups.'
                : 'Manage this list under Units & Groups.'
            }
            error={errors.businessUnit}
            disabled={unitOptions.length === 0 || isSaving}
          >
            <DropdownMenuRadioGroup
              value={businessUnit}
              onValueChange={(value) => {
                setBusinessUnit(value)
                setErrors(({ businessUnit: _cleared, ...rest }) => rest)
              }}
            >
              {unitOptions.map((unit) => (
                <DropdownMenuRadioItem key={unit.id} value={unit.id}>
                  {unit.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </AccessSelect>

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

          <AccessSelect
            id="accessGroups"
            label="Access groups"
            value={groupText}
            placeholder={placeholder ?? 'None selected'}
            help={
              options && groupOptions.length === 0
                ? 'There are no active access groups. Add one under Units & Groups.'
                : 'Optional. Select any number.'
            }
            error={errors.accessGroups}
            disabled={groupOptions.length === 0 || isSaving}
          >
            {groupOptions.map((group) => (
              <DropdownMenuCheckboxItem
                key={group.id}
                checked={groups.includes(group.id)}
                onCheckedChange={(checked) => toggleGroup(group.id, checked)}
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
              {isSaving ? 'Saving…' : submitLabels[mode]}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
