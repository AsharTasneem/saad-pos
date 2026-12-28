import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { RenderBlocks } from '@/components/componentGeneration'
import { getPage, getPageSlugs, isDraft } from '@/lib/data'
import { pageMetadata } from '@/lib/metadata'

type Props = { params: Promise<{ slug?: string[] }> }
const slugOf = (s?: string[]) => (s && s.length ? s.join('/') : 'home')

export async function generateStaticParams() {
  return (await getPageSlugs()).map((p) => ({ slug: p.slug === 'home' ? [] : [p.slug] }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = slugOf((await params).slug)
  const page = await getPage(slug, await isDraft())
  if (!page) return {}
  return pageMetadata({ title: page.meta?.title || page.title, description: page.meta?.description, path: slug === 'home' ? '/' : '/' + slug, image: page.meta?.image, noindex: page.meta?.noindex })
}

export default async function CmsPage({ params }: Props) {
  const slug = slugOf((await params).slug)
  const page = await getPage(slug, await isDraft())
  if (!page) notFound()
  const blocks = <RenderBlocks blocks={page.layout} />
  // Inner pages get the "internal" styling scope (see @custom-variant internal in globals.css); the home page renders as is.
  return slug === 'home' ? blocks : <div className="page-internal">{blocks}</div>
}
