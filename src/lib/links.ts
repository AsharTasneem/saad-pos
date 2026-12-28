type LinkLike = { type?: string | null; url?: string | null; label?: string | null; newTab?: boolean | null; page?: number | string | { slug?: string } | null } | null | undefined

export function hrefOf(link: LinkLike): string {
  if (!link) return '#'
  if (link.type === 'page' && link.page && typeof link.page === 'object' && link.page.slug) {
    return link.page.slug === 'home' ? '/' : '/' + link.page.slug
  }
  return link.url || '#'
}
export const isExternal = (href: string) => /^(https?:|mailto:|tel:)/.test(href)

/** The address a link points to, or null when it points nowhere (no page picked and no URL). */
export function linkHref(link: LinkLike): string | null {
  const href = hrefOf(link)
  return href && href !== '#' ? href : null
}
