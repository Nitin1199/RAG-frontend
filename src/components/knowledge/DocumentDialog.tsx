import { FileUp, RefreshCw, Trash2, TriangleAlert } from 'lucide-react'
import type { ApiError } from '@/api/errors'
import { StateMessage } from '@/components/common/StateMessage'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import type { KnowledgeDocument, KnowledgeDocumentDetail } from '@/types/knowledge'
import type { DocumentAction } from './DocumentMenu'
import { accessLevelLabels, formatDate, searchableText, uploaderName } from './labels'
import { StatusBadge } from './StatusBadge'
import { Timeline } from './Timeline'
import { canDelete, canProcessAgain, unavailableReason } from './timeline'
import { formatFileSize } from './uploadForm'

interface DocumentDialogProps {
  document: KnowledgeDocumentDetail | null
  error: ApiError | null
  isBusy: boolean
  onRetry: () => void
  onAction: (action: DocumentAction, document: KnowledgeDocument) => void
  onClose: () => void
  onCloseAutoFocus: (event: Event) => void
}

export function DocumentDialog(props: DocumentDialogProps) {
  const { document, error, isBusy, onRetry, onAction, onClose, onCloseAutoFocus } = props
  // 400 is a malformed ID in the address bar.
  const missing = error?.status === 404 || error?.status === 400

  const rows = document && [
    ['Description', document.description || 'None'],
    ['File', `${document.originalFileName} (${formatFileSize(document.fileSizeBytes)})`],
    ['Uploaded by', uploaderName(document)],
    ['Business unit', document.businessUnitLabel],
    ['Access level', accessLevelLabels[document.accessLevel]],
    ['Access groups', document.accessGroupLabels.join(', ') || 'None'],
    ['Chunks', String(document.chunkCount)],
    ['First uploaded', formatDate(document.createdAt)],
    ['Last updated', formatDate(document.updatedAt)],
    ['Document ID', document.documentId],
  ]

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-2xl"
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <DialogHeader>
          <DialogTitle className="pr-8 break-words">
            {document?.title ?? (missing ? 'Document not found' : 'Document')}
          </DialogTitle>
          <DialogDescription>
            {document ? `Version ${document.version}` : missing ? 'It may have been removed.' : 'Details'}
          </DialogDescription>
        </DialogHeader>

        {!document ? (
          error ? (
            !missing && (
              <StateMessage
                icon={TriangleAlert}
                title="Could not load the document"
                description={error.message}
                action={<Button onClick={onRetry}>Try again</Button>}
              />
            )
          ) : (
            <div role="status" aria-label="Loading document" className="flex flex-col gap-2">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-32 w-full" />
            </div>
          )
        ) : (
          <>
            {error && (
              <p role="alert" className="text-sm break-words text-destructive">
                Could not update: {error.message}
              </p>
            )}

            <section className="flex flex-col gap-2 rounded-xl border p-3">
              <div>
                <StatusBadge status={document.status} />
              </div>
              <Timeline document={document} />
              {document.errorMessage && <p className="text-sm break-words text-destructive">{document.errorMessage}</p>}
              {searchableText(document) && (
                <p className="text-xs text-muted-foreground">{searchableText(document)}</p>
              )}
            </section>

            <dl className="grid gap-3 sm:grid-cols-2">
              {rows?.map(([term, value]) => (
                <div key={term} className="min-w-0">
                  <dt className="text-xs font-medium text-muted-foreground">{term}</dt>
                  <dd className="break-words">{value}</dd>
                </div>
              ))}
            </dl>

            {document.previousVersions.length > 0 && (
              <section className="flex flex-col gap-2">
                <h3 className="text-sm font-semibold">Previous versions</h3>
                <ul className="flex flex-col divide-y rounded-xl border">
                  {document.previousVersions.map((version) => (
                    <li key={version.version} className="flex flex-col gap-1 p-3 text-xs">
                      <p className="flex flex-wrap items-center gap-2 text-sm">
                        <span className="font-medium">Version {version.version}</span>
                        <span className="min-w-0 break-all text-muted-foreground">{version.originalFileName}</span>
                        <StatusBadge status={version.status} />
                      </p>
                      <p className="text-muted-foreground">
                        Uploaded {formatDate(version.uploadedAt)} by {uploaderName(version)} ·{' '}
                        {formatFileSize(version.fileSizeBytes)}
                      </p>
                      <p className="text-muted-foreground">
                        Indexing started {version.indexingStartedAt ? formatDate(version.indexingStartedAt) : '—'} ·{' '}
                        {version.failedAt
                          ? `Failed ${formatDate(version.failedAt)}`
                          : `Indexed ${version.indexedAt ? formatDate(version.indexedAt) : '—'}`}
                      </p>
                      {version.errorMessage && <p className="break-words text-destructive">{version.errorMessage}</p>}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {unavailableReason(document.status) && (
              <p className="text-xs text-muted-foreground">{unavailableReason(document.status)}</p>
            )}
            <DialogFooter>
              <Button
                variant="outline"
                disabled={isBusy || !canProcessAgain(document.status)}
                onClick={() => onAction('version', document)}
              >
                <FileUp /> Upload new version
              </Button>
              <Button
                variant="outline"
                disabled={isBusy || !canProcessAgain(document.status)}
                onClick={() => onAction('reindex', document)}
              >
                <RefreshCw /> Reindex
              </Button>
              <Button
                variant="destructive"
                disabled={isBusy || !canDelete(document.status)}
                onClick={() => onAction('delete', document)}
              >
                <Trash2 /> {document.status === 'DELETING' ? 'Delete again' : 'Delete'}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
