import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { updateProfile } from '@/api/authApi'
import { toApiError } from '@/api/errors'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useCurrentUser } from '@/hooks/useCurrentUser'

export function ProfileForm() {
  const { user, setProfile } = useCurrentUser()
  const [name, setName] = useState(user?.profile.name ?? '')
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setSaving] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setSaving(true)
    try {
      const saved = await updateProfile({ name: name.trim() })
      setName(saved.name)
      setProfile({ email: user?.profile.email ?? '', ...saved })
      toast.success('Your profile was saved.')
    } catch (reason) {
      const apiError = toApiError(reason)
      setError(apiError.fieldErrors.map((e) => e.message).join(' ') || apiError.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="flex max-w-sm flex-col gap-4" onSubmit={(event) => void submit(event)} noValidate>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="profileName">Name</Label>
        <Input
          id="profileName"
          autoComplete="name"
          value={name}
          maxLength={100}
          disabled={isSaving}
          onChange={(event) => setName(event.target.value)}
        />
      </div>
      <div className="flex flex-col gap-1 text-sm">
        <span className="font-medium">Email</span>
        <span className="break-words">{user?.profile.email || 'None on record'}</span>
        <span className="text-xs text-muted-foreground">From your sign-in account.</span>
      </div>
      {error && (
        <p role="alert" className="text-sm break-words text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" className="self-start" disabled={isSaving}>
        {isSaving ? 'Saving…' : 'Save'}
      </Button>
    </form>
  )
}
