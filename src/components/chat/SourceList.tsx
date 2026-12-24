import { ChevronRight, FileText } from 'lucide-react'
import type { MessageSource } from '@/types/chat'

// The backend returns one source per chunk, so chunks are grouped by document.
function groupByDocument(sources: MessageSource[]) {
  const documents = new Map<string, { title: string; excerpts: string[] }>()
  for (const { documentId, title, content } of sources) {
    const document = documents.get(documentId) ?? { title, excerpts: [] }
    document.excerpts.push(content)
    documents.set(documentId, document)
  }
  return [...documents]
}

export function SourceList({ sources }: { sources: MessageSource[] }) {
  if (sources.length === 0) return null

  return (
    <section aria-label="Sources" className="flex flex-col gap-2">
      <h3 className="text-xs font-medium text-muted-foreground">Sources</h3>
      <ul className="flex flex-col gap-2">
        {groupByDocument(sources).map(([documentId, { title, excerpts }]) => (
          <li key={documentId}>
            <details className="group rounded-xl border bg-card">
              <summary className="flex list-none items-center gap-2 rounded-xl px-3 py-2 text-sm outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50">
                <FileText className="size-4 shrink-0 text-primary" />
                <span className="min-w-0 flex-1 truncate">{title}</span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {excerpts.length} {excerpts.length === 1 ? 'excerpt' : 'excerpts'}
                </span>
                <ChevronRight className="size-4 shrink-0 transition-transform group-open:rotate-90" />
              </summary>
              <div className="flex max-h-60 flex-col gap-2 overflow-y-auto border-t p-3">
                {excerpts.map((excerpt, index) => (
                  <p key={index} className="text-xs break-words whitespace-pre-wrap text-muted-foreground">
                    {excerpt}
                  </p>
                ))}
              </div>
            </details>
          </li>
        ))}
      </ul>
    </section>
  )
}
