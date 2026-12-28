import type { Media } from '@/payload-types'

export type Pic = { url: string; alt: string; width: number | null; height: number | null }

/** A populated media document as a plain picture, or null when it is missing or not populated. */
export function pic(m: unknown): Pic | null {
  if (!m || typeof m !== 'object') return null
  const x = m as Media
  return x.url ? { url: x.url, alt: x.alt ?? '', width: x.width ?? null, height: x.height ?? null } : null
}

export const pics = (list: unknown): Pic[] => (Array.isArray(list) ? list.map(pic).filter((p): p is Pic => p !== null) : [])
