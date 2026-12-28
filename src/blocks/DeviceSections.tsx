import Link from 'next/link'
import { DeviceCard, deviceKicker } from '@/components/DeviceCard'
import { DevicePicture } from '@/components/DevicePicture'
import { TextRevealText } from '@/components/TextRevealText'
import { CmsButton } from '@/components/ui/CmsLink'
import { list, text } from '@/lib/cms'
import { getDevicePage, getDevices } from '@/lib/data'
import { pic } from '@/lib/media'
import { stagger, words } from '@/lib/motion'
import type { Device } from '@/payload-types'
import type { DeviceBlockOf, DeviceLayoutBlock } from './types'

/**
 * Sections of the shared device page layout. The block holds the heading, the device holds the content.
 * A section returns nothing when the device has nothing for it.
 */
type Props<T extends DeviceLayoutBlock['blockType']> = DeviceBlockOf<T> & { device: Device }

/** The device photos are small, so they are never drawn much larger than their real size. */
function Photo({ device, priority = false, className = 'max-h-[420px]' }: { device: Device; priority?: boolean; className?: string }) {
  const img = pic(device.image)
  if (!img) return <DevicePicture device={device} className="h-[320px] w-full max-w-[420px] rounded-[28px]" />
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={img.url} alt={img.alt} width={img.width ?? undefined} height={img.height ?? undefined} style={{ width: Math.min(420, Math.round((img.width ?? 280) * 1.3)) }} className={'relative h-auto max-w-full object-contain ' + className} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} />
}

const big = 'text-[clamp(2.1rem,4vw,3.375rem)] font-semibold leading-[1.03] tracking-[-0.03em]'

export function DeviceHeroBlock({ device: d, ...b }: Props<'deviceHero'>) {
  const kicker = deviceKicker(d)
  const summary = text(d.summary)
  return (
    <section className="isolate overflow-hidden bg-[linear-gradient(180deg,#ffffff_0%,#f4ebff_45%,#d9c4f7_100%)]">
      {/* One screen high, like the home hero: the photo takes whatever height the text leaves. */}
      <div className="wrap flex min-h-[100svh] flex-col items-center pb-8 pt-28 text-center lg:pt-[128px]">
        <h1 data-motion="words" data-delay="0.1" className="text-[clamp(2.6rem,5.2vw,4rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-[#0a0d12]">{words(d.name)}</h1>
        {summary && <p data-motion="soft" data-delay="0.35" className="mt-4 max-w-[520px] text-base leading-[1.4] text-[#414651] lg:text-lg">{summary}</p>}
        <div data-motion="soft" data-delay="0.45" className="relative z-10 mt-6"><CmsButton link={{ ...b.button, label: b.buttonLabel }} /></div>
        <div className="relative mt-6 min-h-[120px] w-full flex-1">
          <div aria-hidden data-motion="glow" data-delay="0.2" className="pointer-events-none absolute -z-10 left-1/2 top-1/2 size-[min(560px,130vw)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.95),rgba(255,255,255,0))]" />
          <div data-motion="device" data-delay="0.3" className="absolute inset-0"><div className="device-float flex size-full items-center justify-center"><Photo device={d} priority className="max-h-full" /></div></div>
        </div>
        {kicker && <p data-motion="soft" data-delay="0.8" className="mt-4 text-sm font-medium text-[#414651]">{kicker}</p>}
      </div>
    </section>
  )
}

export function DeviceIntroBlock({ device: d }: Props<'deviceIntro'>) {
  const intro = text(d.intro)
  if (!intro) return null
  return (
    <section className="wrap py-24 lg:py-[150px]">
      <div className="mx-auto max-w-[820px]"><TextRevealText text={intro} className="text-[clamp(1.6rem,3vw,2.5rem)] font-medium leading-[1.2] tracking-[-0.03em]" /></div>
    </section>
  )
}

/** Big numbers and specs stay hidden until someone has checked them against the manufacturer's sheet. */
export function DeviceNumbersBlock({ device: d, ...b }: Props<'deviceNumbers'>) {
  const numbers = d.specsVerified ? list(d.highlights).filter((h) => text(h.value) && text(h.label)) : []
  if (numbers.length === 0) return null
  const heading = text(b.heading)
  return (
    <section className="bg-soft">
      <div className="wrap pt-20 lg:pt-[120px]">
        {heading && <h2 data-motion="soft" className={big + ' max-w-[900px] text-black'}>{heading}</h2>}
      </div>
      <ul className="mt-14 grid border-t border-[#dedee3] max-md:divide-y md:grid-flow-col md:auto-cols-fr md:divide-x divide-[#dedee3] lg:mt-20">
        {numbers.map((n, i) => (
          <li key={n.id ?? i} className="px-5 py-14 text-center lg:py-20">
            <div>
              <p data-motion="mask" data-delay={stagger(i, 0.12)} className="mask text-[clamp(2.75rem,5vw,4.5rem)] font-semibold leading-none tracking-[-0.05em] text-accent"><span className="mi">{n.value}</span></p>
              <p data-motion="soft" data-delay={stagger(i + 2, 0.12)} className="mx-auto mt-5 max-w-[260px] text-lg leading-[1.35] text-[#414651]">{n.label}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function DeviceFeaturesBlock({ device: d, ...b }: Props<'deviceFeatures'>) {
  const features = list(d.features).filter((f) => text(f.title))
  if (features.length === 0) return null
  const heading = text(b.heading)
  return (
    <section className="wrap grid gap-14 py-20 lg:grid-cols-2 lg:gap-20 lg:py-[160px]">
      {/* On desktop this column pins near the top while the features scroll; the photo box shrinks on short screens so all of it stays visible. */}
      <div className="lg:sticky lg:top-10 lg:self-start">
        {heading && <h2 data-motion="soft" className={big + ' text-black'}>{heading}</h2>}
        <div data-motion="soft" data-delay="0.12" className="mt-10 flex h-[360px] items-center justify-center rounded-[30px] bg-accent-tint p-8 lg:h-[clamp(320px,calc(100svh-300px),360px)]"><Photo device={d} className="max-h-full" /></div>
      </div>
      <ul className="divide-y divide-line">
        {features.map((f, i) => (
          <li key={f.id ?? i} className="py-9 first:pt-0 last:pb-0 lg:py-12">
            <div data-motion="soft">
              <h3 className="text-[clamp(1.4rem,2.1vw,1.875rem)] font-medium leading-[1.15] tracking-[-0.03em] text-black">{f.title}</h3>
              {text(f.text) && <p className="mt-3 max-w-[460px] text-lg leading-[1.45] text-[#535862]">{f.text}</p>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function DeviceSpecsBlock({ device: d, ...b }: Props<'deviceSpecs'>) {
  const specs = d.specsVerified ? list(d.specs).filter((s) => text(s.label) && text(s.value)) : []
  if (specs.length === 0) return null
  const heading = text(b.heading)
  return (
    <section className="bg-ink text-white">
      <div className="wrap grid gap-12 py-20 lg:grid-cols-[1fr_2fr] lg:gap-20 lg:py-[150px]">
        {heading && <h2 data-motion="soft" className={big}>{heading}</h2>}
        <dl className="divide-y divide-white/15 border-y border-white/15">
          {specs.map((s, i) => (
            <div key={s.id ?? i} data-motion="soft" data-delay={stagger(i, 0.06)} className="grid gap-1 py-5 sm:grid-cols-[200px_1fr] sm:gap-8 lg:py-6">
              <dt className="text-lg text-[#a4a7ae]">{s.label}</dt>
              <dd className="text-xl font-medium leading-[1.3] tracking-[-0.02em] lg:text-2xl">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

export function DeviceFitBlock({ device: d, ...b }: Props<'deviceFit'>) {
  const lines = list(d.bestFor).filter((l) => text(l.text))
  if (lines.length === 0) return null
  const heading = text(b.heading)
  return (
    <section className="wrap grid gap-10 py-16 lg:grid-cols-[1fr_2fr] lg:gap-20 lg:py-[100px]">
      {heading && <h2 data-motion="soft" className="text-2xl font-medium leading-[1.1] tracking-[-0.03em] text-[#7a31bd]">{heading}</h2>}
      <ul className="space-y-5 lg:space-y-7">
        {lines.map((l, i) => <li key={l.id ?? i} data-motion="mask" data-delay={stagger(i, 0.1)} className="mask text-[clamp(1.5rem,2.5vw,2.25rem)] font-medium leading-[1.12] tracking-[-0.035em] text-black"><span className="mi">{l.text}</span></li>)}
      </ul>
    </section>
  )
}

export async function DeviceRelatedBlock({ device: d, ...b }: Props<'deviceRelated'>) {
  const brand = d.brand && typeof d.brand === 'object' ? d.brand : null
  if (!brand) return null
  const [devices, shared] = await Promise.all([getDevices(brand.id, 12), getDevicePage()])
  const related = devices.filter((x) => x.id !== d.id && x._status === 'published' && text(x.name)).slice(0, 3)
  if (related.length === 0) return null
  const back = brand.page && typeof brand.page === 'object' ? brand.page : null
  const allLabel = text(b.linkLabel)
  const heading = text(b.heading)
  return (
    <section className="wrap py-16 lg:py-[100px]">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 lg:mb-14">
        {heading && <h2 data-motion="soft" className="h-md">{heading}</h2>}
        {back && allLabel && <Link href={'/' + back.slug} className="text-base font-medium text-[#7a31bd] underline decoration-1 decoration-[#7a31bd]/35 underline-offset-[6px] transition-colors hover:decoration-[#7a31bd] lg:mb-1">{allLabel}</Link>}
      </div>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {related.map((x, i) => <DeviceCard key={x.id} device={x} delay={stagger(i)} detailsLabel={text(shared.cardLabel)} />)}
      </ul>
    </section>
  )
}
