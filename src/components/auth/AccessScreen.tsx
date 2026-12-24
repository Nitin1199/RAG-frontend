import type { ReactNode } from 'react'
import { LoaderCircle } from 'lucide-react'
import { Logo } from '@/components/common/Logo'
import { ThemeToggle } from '@/components/layout/ThemeToggle'
import { APP_NAME } from '@/config/app'

interface AccessScreenProps {
  title: string
  description?: ReactNode
  isLoading?: boolean
  children?: ReactNode
}

// Full page shown instead of the application while the user cannot use it.
export function AccessScreen({ title, description, isLoading, children }: AccessScreenProps) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex justify-end p-3">
        <ThemeToggle />
      </header>
      <main className="flex flex-1 items-center justify-center px-4 pb-16">
        <div className="flex w-full max-w-md flex-col items-center gap-4 rounded-2xl border bg-card p-8 text-center shadow-md">
          <Logo className="size-14 rounded-2xl" />
          <p className="text-sm font-medium text-muted-foreground">{APP_NAME}</p>
          <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
          {isLoading && (
            <div role="status">
              <LoaderCircle className="size-6 animate-spin text-primary" />
              <span className="sr-only">Loading</span>
            </div>
          )}
          {description && <p className="text-sm break-words text-muted-foreground">{description}</p>}
          {children && <div className="flex flex-wrap justify-center gap-2 pt-1">{children}</div>}
        </div>
      </main>
    </div>
  )
}
