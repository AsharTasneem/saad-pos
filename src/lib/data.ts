import { cache } from 'react'
import { draftMode } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import type { Device, HardwareBrand } from '@/payload-types'

export const getPayloadClient = cache(async () => getPayload({ config }))

export const getSettings = cache(async () => (await getPayloadClient()).findGlobal({ slug: 'site-settings' }))

/** Interface texts from Site settings; every value is a string, empty when not set. */
export const getTexts = cache(async () => {
  const t = ((await getSettings()).texts ?? {}) as Record<string, unknown>
  const s = (k: string) => (typeof t[k] === 'string' && (t[k] as string).trim() ? (t[k] as string) : '')
  return {
    notFoundCode: s('notFoundCode'), notFoundHeading: s('notFoundHeading'), notFoundText: s('notFoundText'), notFoundButton: s('notFoundButton'),
    allArticles: s('allArticles'), moreArticles: s('moreArticles'), formReference: s('formReference'), skipToContent: s('skipToContent'), exitPreview: s('exitPreview'),
    homeLink: s('homeLink'), mainNav: s('mainNav'), filterArticles: s('filterArticles'), billingPeriod: s('billingPeriod'), mapTitle: s('mapTitle'), spamTrap: s('spamTrap'), submenuToggle: s('submenuToggle'),
  }
})

export const getHeader = cache(async () => (await getPayloadClient()).findGlobal({ slug: 'header', depth: 2 }))
export const getFooter = cache(async () => (await getPayloadClient()).findGlobal({ slug: 'footer', depth: 2 }))

export const getPage = cache(async (slug: string, draft = false) => {
  const p = await getPayloadClient()
  const res = await p.find({ collection: 'pages', where: { slug: { equals: slug } }, limit: 1, depth: 2, draft, overrideAccess: draft })
  return res.docs[0] ?? null
})

export const getPageSlugs = cache(async () => {
  const p = await getPayloadClient()
  const res = await p.find({ collection: 'pages', limit: 200, depth: 0, select: { slug: true, updatedAt: true } })
  return res.docs
})

export async function isDraft() {
  try { return (await draftMode()).isEnabled } catch { return false }
}

export const getPosts = cache(async (limit = 50) => {
  const p = await getPayloadClient()
  return (await p.find({ collection: 'posts', limit, depth: 1, sort: '-publishedAt' })).docs
})

export const getPost = cache(async (slug: string) => {
  const p = await getPayloadClient()
  return (await p.find({ collection: 'posts', where: { slug: { equals: slug } }, limit: 1, depth: 1 })).docs[0] ?? null
})

export const getDevices = cache(async (brandId?: number | string, limit = 40, sort = 'order') => {
  const p = await getPayloadClient()
  const res = await p.find({ collection: 'devices', where: brandId ? { brand: { equals: brandId } } : undefined, limit, depth: 1, sort })
  return res.docs as (Device & { brand: HardwareBrand })[]
})

export const getDevicePage = cache(async () => (await getPayloadClient()).findGlobal({ slug: 'device-page', depth: 2 }))

export const getDevice = cache(async (slug: string, draft = false) => {
  const p = await getPayloadClient()
  return (await p.find({ collection: 'devices', where: { slug: { equals: slug } }, limit: 1, depth: 2, draft, overrideAccess: draft })).docs[0] ?? null
})

/** Addresses of the published devices, for the sitemap and for building the pages ahead of time. */
export const getDeviceSlugs = cache(async () => {
  const p = await getPayloadClient()
  return (await p.find({ collection: 'devices', limit: 1000, depth: 0, overrideAccess: false, select: { slug: true, updatedAt: true, meta: { noindex: true } } })).docs
})

/** Articles for a list section: sorted, optionally from one category. */
export const getPostsSorted = cache(async (sort: string, limit: number, categoryId?: number | string) => {
  const p = await getPayloadClient()
  return (await p.find({ collection: 'posts', where: categoryId !== undefined ? { category: { equals: categoryId } } : undefined, limit, depth: 1, sort })).docs
})

/** Testimonials in creation order (newest or oldest first). */
export const getTestimonialsSorted = cache(async (sort: string, limit: number) => {
  const p = await getPayloadClient()
  return (await p.find({ collection: 'testimonials', limit, depth: 1, sort })).docs
})

export const getForm = cache(async (id: number | string) => (await getPayloadClient()).findByID({ collection: 'forms', id, depth: 0 }))
