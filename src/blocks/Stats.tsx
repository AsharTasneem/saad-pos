/* eslint-disable @next/next/no-img-element */
import { CountUp } from '@/components/CountUp'
import { TextRevealText } from '@/components/TextRevealText'
import { CmsMedia } from '@/components/ui/CmsMedia'
import { Icon } from '@/components/ui/Icon'
import { list, text } from '@/lib/cms'
import { chars } from '@/lib/motion'
import { pic } from '@/lib/media'
import type { BlockOf } from './types'

/**
 * Reference layout (1320px): columns 280 | 1fr | 280 | 280, 24px gaps.
 * Row 1: icon + heading + text (cols 1-2), two numbers (cols 3, 4). Row 2: number, picture (cols 2-3), number.
 */
export function StatsBlock(b: BlockOf<'stats'>) {
  // A number card needs a real number and a label.
  const items = list(b.items).filter((it) => typeof it.value === 'number' && Number.isFinite(it.value) && text(it.label))
  const heading = text(b.heading)
  if (items.length === 0 && !heading) return null
  const [a, c, d, e, ...rest] = items
  const icon = pic(b.iconImage)
  const art = b.showMedia ? (
    b.media?.source === 'upload' ? <CmsMedia media={b.media} className="size-full [&_img]:size-full [&_img]:object-cover" /> : <div aria-hidden className="size-full bg-[radial-gradient(120%_140%_at_20%_20%,#ff7a45_0%,transparent_45%),radial-gradient(100%_120%_at_80%_80%,#1f6f78_0%,transparent_50%),linear-gradient(120deg,#f2b27a,#3c7f86)]" />
  ) : null
  const Card = ({ it, className = '' }: { it: (typeof items)[number]; className?: string }) => (
    <li className={'flex min-h-56 flex-col justify-between rounded-3xl bg-white px-8 py-6 max-lg:items-center max-lg:text-center lg:h-[289px] ' + className}>
      <p className="font-num text-[clamp(3rem,5vw,4.5rem)] font-medium leading-none tracking-[0.02em] text-black"><CountUp value={it.value} prefix={text(it.prefix) ?? ''} suffix={text(it.suffix) ?? ''} /></p>
      <p className="text-2xl font-medium leading-[1.033] tracking-[-0.03em] text-black">{it.label}</p>
    </li>
  )
  return (
    <section className={b.tone === 'white' ? 'bg-white' : 'bg-[#f7f7f7]'}>
      <div className="wrap py-20 lg:py-[110px]">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[280px_minmax(0,1fr)_280px_280px] lg:gap-x-6">
          <li className="max-lg:text-center sm:col-span-2 lg:pb-[72px]">
            {(icon || text(b.icon)) && (
              <span className="mb-12 grid size-[60px] place-items-center rounded-[14px] max-lg:mx-auto bg-white shadow-[0_0.5px_1px_rgba(0,0,0,0.25)] lg:mb-[94px]">
                {icon ? <img src={icon.url} alt="" className="size-[38px] object-contain" /> : <Icon name={b.icon} className="size-7" strokeWidth={1.4} />}
              </span>
            )}
            {heading && <h2 data-motion="chars" className="text-[clamp(2.4rem,4.2vw,3.75rem)] font-medium leading-[1.017] tracking-[-0.02em] text-black">{chars(heading)}</h2>}
            {text(b.text) && <div className="mt-5 max-w-[536px] max-lg:mx-auto"><TextRevealText text={b.text!} className="font-num text-[1.25rem] leading-[1.333] tracking-[-0.03em] lg:text-2xl" /></div>}
          </li>
          {a && <Card it={a} className="lg:self-end" />}
          {c && <Card it={c} className="lg:self-end" />}
          {d && <Card it={d} />}
          {art && <li className="min-h-56 overflow-hidden rounded-3xl sm:order-last sm:col-span-2 lg:order-none lg:h-[289px]">{art}</li>}
          {e && <Card it={e} />}
          {rest.map((it) => <Card key={it.id} it={it} />)}
        </ul>
      </div>
    </section>
  )
}
