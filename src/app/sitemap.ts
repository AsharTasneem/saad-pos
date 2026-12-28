import type { MetadataRoute } from 'next'
import { getDeviceSlugs, getPageSlugs, getPosts } from '@/lib/data'
import { siteUrl } from '@/lib/site'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [pages, posts, devices] = await Promise.all([getPageSlugs(), getPosts(), getDeviceSlugs()])
  return [
    ...pages.map((p) => ({ url: siteUrl + (p.slug === 'home' ? '' : '/' + p.slug), lastModified: p.updatedAt })),
    ...devices.filter((d) => !d.meta?.noindex).map((d) => ({ url: siteUrl + '/devices/' + d.slug, lastModified: d.updatedAt })),
    ...posts.map((p) => ({ url: siteUrl + '/blog/' + p.slug, lastModified: p.updatedAt })),
  ]
}
