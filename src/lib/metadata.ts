import type { Metadata } from 'next'
import type { Media } from '@/payload-types'
import { getSettings } from '@/lib/data'
import { siteUrl } from '@/lib/site'

/** Full address of a populated picture. Payload already returns a full address when the site URL is set. */
const shareUrl = (m: unknown) => {
  const url = m && typeof m === 'object' ? (m as Media).url : null
  return url ? new URL(url, siteUrl).toString() : null
}

/** The share picture is the page's own, or the default one from Site settings. */
export async function pageMetadata({ title, description, path, image, noindex }: { title: string; description?: string | null; path: string; image?: Media | number | string | null; noindex?: boolean | null }): Promise<Metadata> {
  const share = shareUrl(image) ?? shareUrl((await getSettings()).defaultImage)
  const img = share ? [{ url: share }] : undefined
  return {
    title,
    description: description ?? undefined,
    alternates: { canonical: siteUrl + path },
    openGraph: { title, description: description ?? undefined, url: siteUrl + path, type: 'website', images: img },
    robots: noindex ? { index: false, follow: false } : undefined,
  }
}
