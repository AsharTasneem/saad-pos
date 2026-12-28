import { pic } from '@/lib/media'
import type { Media } from '@/payload-types'
import { illustrations, type PresetName } from './Illustrations'

type M = { source?: string | null; preset?: string | null; image?: number | string | Media | null } | null | undefined

/** An uploaded picture when one is set and populated, otherwise the chosen built-in illustration.
 *  Uploads are treated as 2x images: they never display wider than half their pixel width, so drawings keep their size. */
export function CmsMedia({ media, className = '' }: { media: M; className?: string }) {
  const img = media?.source === 'upload' ? pic(media.image) : null
  if (img) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={img.url} alt={img.alt} width={img.width ?? undefined} height={img.height ?? undefined} className={className} style={img.width ? { maxWidth: img.width / 2 } : undefined} loading="lazy" decoding="async" />
  }
  const Preset = illustrations[(media?.preset as PresetName) ?? 'phone'] ?? illustrations.phone
  return <div className={'text-ink ' + className}><Preset /></div>
}
