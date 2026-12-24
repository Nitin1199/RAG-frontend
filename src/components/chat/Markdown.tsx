import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'

// Model output is untrusted: raw HTML is not rendered (react-markdown's default),
// and images are not loaded, so an answer cannot send data to a remote URL.
const components: Components = {
  h1: ({ node: _node, ...props }) => <h3 className="text-lg font-semibold" {...props} />,
  h2: ({ node: _node, ...props }) => <h3 className="text-base font-semibold" {...props} />,
  h3: ({ node: _node, ...props }) => <h4 className="font-semibold" {...props} />,
  ul: ({ node: _node, ...props }) => <ul className="list-disc space-y-1 pl-5" {...props} />,
  ol: ({ node: _node, ...props }) => <ol className="list-decimal space-y-1 pl-5" {...props} />,
  a: ({ node: _node, ...props }) => (
    <a className="text-primary underline underline-offset-2" target="_blank" rel="noopener noreferrer" {...props} />
  ),
  img: ({ alt }) => <span className="text-muted-foreground">[image: {alt}]</span>,
  blockquote: ({ node: _node, ...props }) => (
    <blockquote className="border-l-2 border-primary/40 pl-3 text-muted-foreground" {...props} />
  ),
  code: ({ node: _node, ...props }) => <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em]" {...props} />,
  pre: ({ node: _node, ...props }) => (
    <pre
      tabIndex={0}
      className="overflow-x-auto rounded-xl border bg-muted p-3 text-[0.85rem] outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&_code]:bg-transparent [&_code]:p-0"
      {...props}
    />
  ),
  table: ({ node: _node, ...props }) => (
    <div tabIndex={0} className="overflow-x-auto rounded-xl border outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
      <table className="w-full border-collapse text-left" {...props} />
    </div>
  ),
  th: ({ node: _node, ...props }) => <th className="border-b bg-muted px-3 py-2 font-semibold" {...props} />,
  td: ({ node: _node, ...props }) => <td className="border-b px-3 py-2 align-top [tr:last-child_&]:border-b-0" {...props} />,
}

export function Markdown({ children }: { children: string }) {
  return (
    <div className="min-w-0 space-y-3 text-sm leading-relaxed break-words">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  )
}
