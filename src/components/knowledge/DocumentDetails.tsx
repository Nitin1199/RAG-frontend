import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import type { KnowledgeDocument } from '@/types/knowledge'
import { accessLevelLabels, formatDate, uploaderName } from './labels'
import { StatusBadge } from './StatusBadge'
import { formatFileSize } from './uploadForm'

interface DocumentDetailsProps {
  document: KnowledgeDocument | null
  onClose: () => void
  onCloseAutoFocus: (event: Event) => void
}

export function DocumentDetails({ document, onClose, onCloseAutoFocus }: DocumentDetailsProps) {
  const rows = document && [
    ['Status', <StatusBadge key="status" status={document.status} />],
    ...(document.errorMessage ? [['Error', document.errorMessage] as const] : []),
    ['Description', document.description || 'None'],
    ['File', `${document.originalFileName} (${formatFileSize(document.fileSizeBytes)})`],
    ['Business unit', document.businessUnitLabel],
    ['Access level', accessLevelLabels[document.accessLevel]],
    ['Access groups', document.accessGroupLabels.join(', ') || 'None'],
    ['Chunks', document.chunkCount],
    ['Version', document.version],
    ['Uploaded by', uploaderName(document)],
    ['Created', formatDate(document.createdAt)],
    ['Last updated', formatDate(document.updatedAt)],
    ['Processing started', document.processingStartedAt ? formatDate(document.processingStartedAt) : 'Not running'],
    ['Indexed', document.indexedAt ? formatDate(document.indexedAt) : 'Not yet'],
    ['Document ID', document.documentId],
  ] as const

  return (
    <Sheet open={document !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="overflow-y-auto data-[side=right]:w-full" onCloseAutoFocus={onCloseAutoFocus}>
        <SheetHeader>
          <SheetTitle className="pr-8 break-words">{document?.title}</SheetTitle>
          <SheetDescription>Document details</SheetDescription>
        </SheetHeader>
        <dl className="flex flex-col gap-3 px-4 pb-6">
          {rows?.map(([term, value]) => (
            <div key={term}>
              <dt className="text-xs font-medium text-muted-foreground">{term}</dt>
              <dd className="break-words">{value}</dd>
            </div>
          ))}
        </dl>
      </SheetContent>
    </Sheet>
  )
}
