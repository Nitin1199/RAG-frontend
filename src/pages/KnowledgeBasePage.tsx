import { useEffect, useState } from 'react'
import { FileText, TriangleAlert, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { useCatalog } from '@/components/admin/useCatalog'
import { PageContainer } from '@/components/common/PageContainer'
import { StateMessage } from '@/components/common/StateMessage'
import { DocumentDetails } from '@/components/knowledge/DocumentDetails'
import { FilterMenu } from '@/components/knowledge/FilterMenu'
import { accessLevelLabels, formatDate, statusLabels, uploaderName } from '@/components/knowledge/labels'
import { StatusBadge } from '@/components/knowledge/StatusBadge'
import { UploadDocumentDialog } from '@/components/knowledge/UploadDocumentDialog'
import { useDocumentList } from '@/components/knowledge/useDocumentList'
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
const COLUMNS = ['Document', 'Business unit', 'Access', 'Status', 'Chunks', 'Uploaded by', 'Created / updated']

export function KnowledgeBasePage() {
  const [filters, setFilters] = useState<DocumentFilters>({})
  const [search, setSearch] = useState('')
  const list = useDocumentList(filters)
  // Every unit, so that documents of an inactive one can still be found.
  const units = useCatalog('business-units')
  const [isUploading, setUploading] = useState(false)
  const [selected, setSelected] = useState<KnowledgeDocument | null>(null)
  const focus = useReturnFocus()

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
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-3xl text-left text-sm">
            <thead className="border-b text-xs text-muted-foreground">
              <tr>
                {COLUMNS.map((column) => (
                  <th key={column} scope="col" className="px-4 py-2 font-medium">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {list.documents.map((document) => (
                <tr key={document.documentId} className="align-top">
                  <td className="max-w-56 px-4 py-3">
                    <button
                      type="button"
                      className="block max-w-full truncate rounded font-medium outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                      title={document.title}
                      onClick={() => {
                        focus.remember()
                        setSelected(document)
                      }}
                    >
                      {document.title}
                    </button>
                    <p className="truncate text-xs text-muted-foreground" title={document.originalFileName}>
                      {document.originalFileName}
                    </p>
                  </td>
                  <td className="px-4 py-3">{document.businessUnitLabel}</td>
                  <td className="px-4 py-3">
                    <p>{accessLevelLabels[document.accessLevel]}</p>
                    <p className="text-xs text-muted-foreground">
                      {document.accessGroupLabels.join(', ') || 'No groups'}
                    </p>
                  </td>
                  <td className="max-w-48 px-4 py-3">
                    <StatusBadge status={document.status} />
                    {document.errorMessage && (
                      <p className="mt-1 line-clamp-2 text-xs break-words text-destructive" title={document.errorMessage}>
                        {document.errorMessage}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 tabular-nums">{document.chunkCount}</td>
                  <td className="max-w-40 truncate px-4 py-3" title={uploaderName(document)}>
                    {uploaderName(document)}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <p>{formatDate(document.createdAt)}</p>
                    <p className="text-muted-foreground">{formatDate(document.updatedAt)}</p>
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
      <DocumentDetails
        // The row may have changed since the drawer was opened.
        document={list.documents.find((item) => item.documentId === selected?.documentId) ?? selected}
        onClose={() => setSelected(null)}
        onCloseAutoFocus={focus.onCloseAutoFocus}
      />
    </PageContainer>
  )
}
