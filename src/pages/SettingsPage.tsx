import { Fragment } from 'react'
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
          <CardDescription className="break-words">
            {[user?.name, user?.email].filter(Boolean).join(' · ')}
          </CardDescription>
        </CardHeader>
        {user && (
          <CardContent>
            <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
              {[
                ['Business unit', user.businessUnit],
                ['Employee', user.isEmployee ? 'Yes' : 'No'],
                ['Access groups', user.accessGroups.join(', ') || 'None'],
                ['Roles', user.roles.join(', ')],
              ].map(([label, value]) => (
                <Fragment key={label}>
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="break-words">{value}</dd>
                </Fragment>
              ))}
            </dl>
          </CardContent>
        )}
      </Card>
    </PageContainer>
  )
}
