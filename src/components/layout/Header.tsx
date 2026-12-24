import { MobileNav } from './MobileNav'
import { ThemeToggle } from './ThemeToggle'
import { UserMenu } from './UserMenu'

export function Header({ title }: { title: string }) {
  return (
    <header className="flex h-15 shrink-0 items-center gap-2 border-b bg-card/80 px-3 backdrop-blur sm:px-5">
      <MobileNav />
      <h1 className="min-w-0 flex-1 truncate text-base font-semibold">{title}</h1>
      <ThemeToggle />
      <UserMenu />
    </header>
  )
}
