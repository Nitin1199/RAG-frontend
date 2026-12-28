import { useRef } from 'react'
import { Ellipsis, Eye, FileUp, RefreshCw, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { KnowledgeDocument } from '@/types/knowledge'
import { canDelete, canProcessAgain, unavailableReason } from './timeline'

export type DocumentAction = 'view' | 'version' | 'reindex' | 'delete'

interface DocumentMenuProps {
  document: KnowledgeDocument
  onAction: (action: DocumentAction, document: KnowledgeDocument) => void
}

export function DocumentMenu({ document, onAction }: DocumentMenuProps) {
  const trigger = useRef<HTMLButtonElement>(null)
  // Run once the menu has closed, so that a dialog can hand focus back to the button.
  const chosen = useRef<DocumentAction | null>(null)
  const choose = (action: DocumentAction) => () => {
    chosen.current = action
  }
  const reason = unavailableReason(document.status)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button ref={trigger} variant="ghost" size="icon" aria-label={`Actions for ${document.title}`}>
          <Ellipsis />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-56"
        onCloseAutoFocus={(event) => {
          const action = chosen.current
          if (!action) return
          chosen.current = null
          event.preventDefault()
          trigger.current?.focus()
          onAction(action, document)
        }}
      >
        <DropdownMenuItem onSelect={choose('view')}>
          <Eye /> View details
        </DropdownMenuItem>
        <DropdownMenuItem disabled={!canProcessAgain(document.status)} onSelect={choose('version')}>
          <FileUp /> Upload new version
        </DropdownMenuItem>
        <DropdownMenuItem disabled={!canProcessAgain(document.status)} onSelect={choose('reindex')}>
          <RefreshCw /> Reindex
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" disabled={!canDelete(document.status)} onSelect={choose('delete')}>
          <Trash2 /> {document.status === 'DELETING' ? 'Delete again' : 'Delete'}
        </DropdownMenuItem>
        {reason && <p className="px-1.5 py-1 text-xs text-muted-foreground">{reason}</p>}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
