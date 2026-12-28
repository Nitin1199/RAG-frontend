import type { ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Label } from '@/components/ui/label'

interface AccessSelectProps {
  id: string
  label: string
  // The chosen value or values, empty if nothing is chosen.
  value: string
  placeholder: string
  help: string
  error: string | undefined
  disabled: boolean
  // The menu items.
  children: ReactNode
}

// A labelled form field that opens a menu of choices.
export function AccessSelect({ id, label, value, placeholder, help, error, disabled, children }: AccessSelectProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label id={`${id}-label`} htmlFor={id}>
        {label}
      </Label>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            disabled={disabled}
            className="w-full justify-between font-normal aria-invalid:border-destructive"
            aria-labelledby={`${id}-label ${id}-value`}
            aria-invalid={Boolean(error)}
            aria-describedby={`${id}-help`}
          >
            <span id={`${id}-value`} className={value ? 'truncate' : 'truncate text-muted-foreground'}>
              {value || placeholder}
            </span>
            <ChevronDown className="text-muted-foreground" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="max-h-60">{children}</DropdownMenuContent>
      </DropdownMenu>
      <p id={`${id}-help`} className={error ? 'text-xs text-destructive' : 'text-xs break-words text-muted-foreground'}>
        {error ?? help}
      </p>
    </div>
  )
}
