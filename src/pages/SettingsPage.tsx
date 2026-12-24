import { Moon, Sun } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { useTheme } from '@/hooks/useTheme'

const themes = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
] as const

export function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const { user } = useCurrentUser()

  return (
    <PageContainer>
      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Saved in this browser.</CardDescription>
        </CardHeader>
        <CardContent className="flex gap-2">
          {themes.map(({ value, label, icon: Icon }) => (
            <Button
              key={value}
              variant={theme === value ? 'default' : 'outline'}
              size="lg"
              aria-pressed={theme === value}
              onClick={() => setTheme(value)}
            >
              <Icon /> {label}
            </Button>
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>
            {user ? [user.name, user.email].filter(Boolean).join(' · ') : 'No account is signed in.'}
          </CardDescription>
        </CardHeader>
      </Card>
    </PageContainer>
  )
}
