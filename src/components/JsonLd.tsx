// Escape "<" so structured data can never close the script tag early.
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  const json = JSON.stringify(data).replace(/</g, () => String.fromCharCode(92) + 'u003c')
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}
