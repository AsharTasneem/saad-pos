import { DeviceCard } from '@/components/DeviceCard'
import { getDevicePage, getDevices } from '@/lib/data'
import { hrefOf } from '@/lib/links'
import { chars, stagger } from '@/lib/motion'
import { list, text } from '@/lib/cms'
import type { Device, HardwareBrand } from '@/payload-types'
import type { BlockOf } from './types'

/** Device cards (src/components/DeviceCard.tsx). Each one links to the device's own page. */
export async function DevicesBlock(b: BlockOf<'devices'>) {
  const brandId = b.brand && typeof b.brand === 'object' ? b.brand.id : b.brand ?? undefined
  // Which devices: display order / newest / name, or a manual, drag-ordered selection.
  const source = b.source ?? 'order'
  const limit = typeof b.limit === 'number' && b.limit > 0 ? b.limit : 12
  const raw: unknown[] = source === 'manual'
    ? list(b.devices as unknown[])
    : await getDevices(brandId, limit, source === 'newest' ? '-createdAt' : source === 'name' ? 'name' : 'order')
  // A device card needs a name and a brand. Drafts never show.
  const devices = raw.filter((d): d is Device & { brand: HardwareBrand } => typeof d === 'object' && d !== null && Boolean(text((d as Device).name)) && typeof (d as Device).brand === 'object' && (d as Device).brand !== null && (d as Device)._status !== 'draft')
  if (devices.length === 0) return null
  const cta = hrefOf(b.ctaLink as never)
  const ctaLabel = text(b.ctaLabel) && cta !== '#' ? b.ctaLabel : null
  const shared = await getDevicePage()
  const heading = text(b.heading)
  const intro = text(b.text)
  return (
    <section className="wrap py-20 lg:py-[120px]">
      {(heading || intro) && <div className="mx-auto mb-12 max-w-[640px] text-center lg:mb-[60px]">
        {heading && <h2 data-motion="chars" className="h-lg">{chars(heading)}</h2>}
        {intro && <p data-motion="up" className="mx-auto mt-6 max-w-[529px] text-base leading-[1.267] tracking-[0.01em] text-[#535862]">{intro}</p>}
      </div>}
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {devices.map((d, i) => <DeviceCard key={d.id} device={d} delay={stagger(i % 3)} detailsLabel={text(shared.cardLabel)} ask={ctaLabel ? { href: cta, label: ctaLabel } : null} />)}
      </ul>
    </section>
  )
}
