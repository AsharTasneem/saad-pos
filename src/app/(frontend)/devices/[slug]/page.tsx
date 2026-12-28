import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { RenderBlocks } from '@/components/componentGeneration'
import { text } from '@/lib/cms'
import { getDevice, getDevicePage, getDeviceSlugs, isDraft } from '@/lib/data'
import { fillTokens } from '@/lib/tokens'
import { pageMetadata } from '@/lib/metadata'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getDeviceSlugs()).filter((d) => text(d.slug)).map((d) => ({ slug: d.slug }))
}

const load = async (slug: string) => {
  const draft = await isDraft()
  const d = await getDevice(slug, draft)
  return d && text(d.name) && (draft || d._status === 'published') ? d : null
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await load((await params).slug)
  return d ? pageMetadata({ title: text(d.meta?.title) ?? d.name, description: text(d.meta?.description) ?? text(d.intro) ?? d.summary, path: '/devices/' + d.slug, image: d.meta?.image ?? d.image, noindex: d.meta?.noindex }) : {}
}

/** Every device page: the shared layout from "Device pages" in the CMS, filled with one device from Devices. */
export default async function DevicePageRoute({ params }: Props) {
  const [d, shared] = await Promise.all([load((await params).slug), getDevicePage()])
  if (!d) notFound()
  const brand = d.brand && typeof d.brand === 'object' ? d.brand : null
  const page = brand?.page && typeof brand.page === 'object' ? brand.page : null
  const layout = fillTokens(shared.layout, { device: d.name, brand: brand?.name ?? '', page: page?.title ?? brand?.name ?? '' })
  return <div className="page-internal"><RenderBlocks blocks={layout} device={d} /></div>
}
