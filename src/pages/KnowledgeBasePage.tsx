import { useEffect, useState } from 'react'
import { FileText, TriangleAlert, Upload } from 'lucide-react'
import { useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { toApiError } from '@/api/errors'
import { deleteKnowledgeDocument, reindexKnowledgeDocument } from '@/api/knowledgeApi'
import { useCatalog } from '@/components/admin/useCatalog'
import { PageContainer } from '@/components/common/PageContainer'
import { StateMessage } from '@/components/common/StateMessage'
import { DocumentDialog } from '@/components/knowledge/DocumentDialog'
import { DocumentMenu, type DocumentAction } from '@/components/knowledge/DocumentMenu'
import { FilterMenu } from '@/components/knowledge/FilterMenu'
import { accessLevelLabels, searchableText, statusLabels, uploaderName } from '@/components/knowledge/labels'
import { NewVersionDialog } from '@/components/knowledge/NewVersionDialog'
import { StatusBadge } from '@/components/knowledge/StatusBadge'
import { Timeline } from '@/components/knowledge/Timeline'
import { UploadDocumentDialog } from '@/components/knowledge/UploadDocumentDialog'
import { useDocument } from '@/components/knowledge/useDocument'
import { useDocumentList } from '@/components/knowledge/useDocumentList'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { useReturnFocus } from '@/hooks/useReturnFocus'
import {
  ACCESS_LEVELS,
  DOCUMENT_STATUSES,
  type DocumentFilters,
  type KnowledgeDocument,
  type UploadedDocument,
} from '@/types/knowledge'

const SEARCH_DELAY_MS = 300
const COLUMNS = ['Document', 'Status', 'Progress']

export function KnowledgeBasePage() {
  const [filters, setFilters] = useState<DocumentFilters>({})
  const [search, setSearch] = useState('')
  const list = useDocumentList(filters)
  // Every unit, so that documents of an inactive one can still be found.
  const units = useCatalog('business-units')
  const [isUploading, setUploading] = useState(false)
  const { documentId } = useParams()
  const navigate = useNavigate()
  const details = useDocument(documentId)
  const [replacing, setReplacing] = useState<KnowledgeDocument | null>(null)
  const [deleting, setDeleting] = useState<KnowledgeDocument | null>(null)
  const [isBusy, setBusy] = useState(false)
  const focus = useReturnFocus()
  // The details popup and the dialogs opened from it each return focus.
  const detailsFocus = useReturnFocus()

  const openDetails = (id: string) => {
    detailsFocus.remember()
    void navigate(`/admin/knowledge/${id}`)
  }
  const closeDetails = () => void navigate('/admin/knowledge')

  const refresh = () => {
    list.reload()
    details.reload()
  }

  const reindex = async (document: KnowledgeDocument) => {
    setBusy(true)
    try {
      await reindexKnowledgeDocument(document.documentId)
      toast.success(`${document.title} will be indexed again.`)
    } catch (error) {
      toast.error(`${document.title}: ${toApiError(error).message}`)
    } finally {
      setBusy(false)
      refresh()
    }
  }

  const remove = async (document: KnowledgeDocument) => {
    setBusy(true)
    try {
      await deleteKnowledgeDocument(document.documentId)
      toast.success(`${document.title} was deleted.`)
      if (document.documentId === documentId) closeDetails()
      else details.reload()
    } catch (error) {
      toast.error(`${document.title}: ${toApiError(error).message}`)
      details.reload()
    } finally {
      setDeleting(null)
      setBusy(false)
      list.reload()
    }
  }

  const act = (action: DocumentAction, document: KnowledgeDocument) => {
    if (action === 'view') return openDetails(document.documentId)
    if (action === 'reindex') return void reindex(document)
    focus.remember()
    if (action === 'version') setReplacing(document)
    else setDeleting(document)
  }

  // Waits for a pause in typing before searching.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const term = search.trim()
      setFilters((current) => {
        if ((current.search ?? '') === term) return current
        const { search: _previous, ...rest } = current
        return term ? { ...rest, search: term } : rest
      })
    }, SEARCH_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [search])

  const setFilter = <Name extends keyof DocumentFilters>(name: Name, value: DocumentFilters[Name] | undefined) =>
    setFilters((current) => {
      const { [name]: _previous, ...rest } = current
      return value ? { ...rest, [name]: value } : rest
    })

  const isFiltered = Object.keys(filters).length > 0 || search !== ''

  const clearFilters = () => {
    setSearch('')
    setFilters({})
  }

  const uploaded = (document: UploadedDocument) => {
    setUploading(false)
    toast.success(`${document.title} was uploaded and is waiting to be processed.`)
    list.reload()
  }

  return (
    <PageContainer description="Add documents that the assistant can answer from.">
      <div className="flex flex-wrap items-center gap-2">
        <Input
          type="search"
          value={search}
          maxLength={200}
          onChange={(event) => setSearch(event.target.value)}
          aria-label="Search by title or filename"
          placeholder="Search by title or filename"
          className="w-full sm:w-64"
        />
        <FilterMenu
          label="Business unit"
          value={filters.businessUnit}
          options={(units.entries ?? []).map(({ id, label, isActive }) => ({
            value: id,
            label: isActive ? label : `${label} (inactive)`,
          }))}
          onChange={(value) => setFilter('businessUnit', value)}
        />
        <FilterMenu
          label="Access level"
          value={filters.accessLevel}
          options={ACCESS_LEVELS.map((level) => ({ value: level, label: accessLevelLabels[level] }))}
          onChange={(value) => setFilter('accessLevel', value)}
        />
        <FilterMenu
          label="Status"
          value={filters.status}
          options={DOCUMENT_STATUSES.map((status) => ({ value: status, label: statusLabels[status] }))}
          onChange={(value) => setFilter('status', value)}
        />
        {isFiltered && (
          <Button variant="ghost" onClick={clearFilters}>
            Clear
          </Button>
        )}
        <Button
          size="lg"
          className="ml-auto"
          onClick={() => {
            focus.remember()
            setUploading(true)
          }}
        >
          <Upload /> Upload Document
        </Button>
      </div>

      {list.error && list.documents.length > 0 && (
        <p role="alert" className="text-sm break-words text-destructive">
          Could not update the list: {list.error}
        </p>
      )}

      {list.isLoading ? (
        <div role="status" aria-label="Loading documents" className="flex flex-col gap-2">
          {[0, 1, 2].map((row) => (
            <Skeleton key={row} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      ) : list.documents.length === 0 ? (
        list.error ? (
          <StateMessage
            icon={TriangleAlert}
            title="Could not load documents"
            description={list.error}
            action={<Button onClick={list.reload}>Try again</Button>}
          />
        ) : (
          <StateMessage
            icon={FileText}
            title={isFiltered ? 'No matching documents' : 'No documents yet'}
            description={
              list.hasMore
                ? 'None found so far. Load more to keep looking.'
                : isFiltered
                  ? 'Try a different search or filter.'
                  : 'Documents you upload will appear here.'
            }
          />
        )
      ) : (
        <div className="relative overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-3xl text-left text-sm">
            <thead className="border-b text-xs text-muted-foreground">
              <tr>
                {COLUMNS.map((column) => (
                  <th key={column} scope="col" className="px-4 py-2 font-medium">
                    {column}
                  </th>
                ))}
                <th scope="col" className="px-2 py-2">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {list.documents.map((document) => (
                <tr key={document.documentId} className="align-top">
                  <td className="w-1/4 max-w-56 px-4 py-3">
                    <p className="flex items-center gap-2">
                      <button
                        type="button"
                        className="min-w-0 truncate rounded font-medium outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                        title={document.title}
                        onClick={() => openDetails(document.documentId)}
                      >
                        {document.title}
                      </button>
                      <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
                        v{document.version}
                      </span>
                    </p>
                    <p className="truncate text-xs text-muted-foreground" title={document.originalFileName}>
                      {document.originalFileName} · {document.businessUnitLabel}
                    </p>
                    <p className="text-xs break-words text-muted-foreground">
                      {[accessLevelLabels[document.accessLevel], ...document.accessGroupLabels].join(' · ')} ·{' '}
                      {document.chunkCount} {document.chunkCount === 1 ? 'chunk' : 'chunks'}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">By {uploaderName(document)}</p>
                  </td>
                  <td className="max-w-48 px-4 py-3">
                    <StatusBadge status={document.status} />
                    {document.errorMessage && (
                      <p className="mt-1 line-clamp-2 text-xs break-words text-destructive" title={document.errorMessage}>
                        {document.errorMessage}
                      </p>
                    )}
                    {searchableText(document) && (
                      <p className="mt-1 text-xs text-muted-foreground">{searchableText(document)}</p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Timeline document={document} />
                  </td>
                  <td className="px-2 py-2 text-right">
                    <DocumentMenu document={document} onAction={act} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {list.isRefreshing && (
        <p className="text-xs text-muted-foreground">Statuses update automatically while documents are processed.</p>
      )}
      {list.hasMore && (
        <Button variant="outline" className="self-center" disabled={list.isLoadingMore} onClick={() => void list.loadMore()}>
          {list.isLoadingMore ? 'Loading…' : 'Load more'}
        </Button>
      )}

      {isUploading && (
        <UploadDocumentDialog
          onUploaded={uploaded}
          onClose={() => setUploading(false)}
          onCloseAutoFocus={focus.onCloseAutoFocus}
        />
      )}
      {documentId && (
        <DocumentDialog
          document={details.document}
          error={details.error}
          isBusy={isBusy}
          onRetry={details.reload}
          onAction={act}
          onClose={closeDetails}
          onCloseAutoFocus={detailsFocus.onCloseAutoFocus}
        />
      )}

      {replacing && (
        <NewVersionDialog
          document={replacing}
          onUploaded={() => {
            toast.success(`A new version of ${replacing.title} was uploaded.`)
            setReplacing(null)
            refresh()
          }}
          onClose={() => setReplacing(null)}
          onCloseAutoFocus={focus.onCloseAutoFocus}
        />
      )}

      <AlertDialog open={deleting !== null} onOpenChange={(open) => !open && !isBusy && setDeleting(null)}>
        <AlertDialogContent onCloseAutoFocus={focus.onCloseAutoFocus}>
          <AlertDialogHeader>
            <AlertDialogTitle className="break-words">Delete {deleting?.title}?</AlertDialogTitle>
            <AlertDialogDescription>
              It is removed from chat answers and its files, including earlier versions, are permanently deleted. A
              record of the deletion is kept. Excerpts already shown in past chats remain there.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isBusy}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={isBusy}
              onClick={(event) => {
                // Keeps the dialog open until the server has answered.
                event.preventDefault()
                if (deleting) void remove(deleting)
              }}
            >
              {isBusy ? 'Deleting…' : 'Delete document'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageContainer>
  )
}
