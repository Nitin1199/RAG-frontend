export function UserMessage({ content }: { content: string }) {
  return (
    <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm break-words whitespace-pre-wrap text-primary-foreground shadow-xs">
      <span className="sr-only">You: </span>
      {content}
    </div>
  )
}
