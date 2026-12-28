import { RichText as PayloadRichText } from '@payloadcms/richtext-lexical/react'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'

/** True when a Lexical document has at least one node to show. */
export function hasRichText(data: unknown): data is SerializedEditorState {
  const children = (data as { root?: { children?: unknown } } | null)?.root?.children
  return Array.isArray(children) && children.length > 0
}

export function RichText({ data }: { data: SerializedEditorState | null | undefined }) {
  if (!hasRichText(data)) return null
  return (
    <div className="prose-body">
      <PayloadRichText data={data} />
    </div>
  )
}
