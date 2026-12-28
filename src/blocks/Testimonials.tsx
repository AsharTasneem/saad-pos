import { getTestimonialsSorted } from '@/lib/data'
import type { Testimonial } from '@/payload-types'
import { chars } from '@/lib/motion'
import { list, text } from '@/lib/cms'
import { pic } from '@/lib/media'
import type { BlockOf } from './types'

function Card({ t }: { t: Testimonial }) {
  const img = pic(t.avatar)
  return (
    <li className="w-[min(467px,82vw)] shrink-0 rounded-3xl bg-[#f7f7f7] p-[30px] transition-colors duration-300 ease-out hover:bg-[#e7cbff]">
      <div data-motion="left" className="flex items-center gap-3">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img.url} alt="" className="size-[50px] rounded-full border border-white object-cover" loading="lazy" />
        ) : (
          <span className="grid size-[50px] place-items-center rounded-full bg-accent-tint font-semibold text-accent-deep">{t.name.slice(0, 1)}</span>
        )}
        <div><p className="text-base font-semibold leading-[1.127] tracking-[-0.02em] text-[#102d23]">{t.name}</p>{text(t.role) && <p className="mt-1 text-sm font-medium leading-[1.367] tracking-[0.01em] text-[#6e6e6e]">{t.role}</p>}</div>
      </div>
      <p className="mt-10 text-lg font-medium leading-[1.333] tracking-[-0.01em] text-[#102d23]">“{t.quote}”</p>
    </li>
  )
}

/** Picked testimonials only: a populated document with a name and a quote, in the order chosen in the CMS. */
const picked = (value: unknown): Testimonial[] =>
  list(value as (Testimonial | number | string)[] | null | undefined).filter((t): t is Testimonial => typeof t === 'object' && t !== null && Boolean(text(t.name)) && Boolean(text(t.quote)))

/** Card width + gap. A row repeats until one copy is wider than a large screen, so the loop never shows a gap. */
const CARD = 487
const MIN_ROW_WIDTH = 2200

/**
 * Two rows picked per page in the CMS (Row 1 drifts right, Row 2 drifts left, about 80px/s as in the reference).
 * Manual: the order within a row is the order the testimonials were dragged into. Newest / oldest: split across two rows.
 * Rows keep moving on hover (the card under the pointer turns purple, as on the reference) and stand still for reduced motion.
 */
export async function TestimonialsBlock(b: BlockOf<'testimonials'>) {
  let rows: Testimonial[][]
  if ((b.source ?? 'manual') === 'manual') {
    rows = [picked(b.row1), picked(b.row2)].filter((r) => r.length > 0)
  } else {
    const limit = typeof b.limit === 'number' && b.limit > 0 ? b.limit : 6
    const all = picked(await getTestimonialsSorted(b.source === 'oldest' ? 'createdAt' : '-createdAt', limit))
    const half = Math.ceil(all.length / 2)
    rows = (all.length < 4 ? [all] : [all.slice(0, half), all.slice(half)]).filter((r) => r.length > 0)
  }
  if (rows.length === 0) return null
  return (
    <section className="overflow-hidden py-20 lg:py-28">
      {(text(b.heading) || text(b.text)) && (
        <div className="wrap mx-auto mb-14 max-w-2xl text-center">
          {text(b.heading) && <h2 data-motion="chars" className="h-lg">{chars(b.heading)}</h2>}
          {text(b.text) && <p data-motion="up" className="lead mx-auto mt-4 max-w-sm">{b.text}</p>}
        </div>
      )}
      <div className="marquee-host space-y-5 [mask-image:linear-gradient(to_right,transparent,#000_6%,#000_94%,transparent)]">
        {rows.map((row, i) => {
          const copies = Math.max(1, Math.ceil(MIN_ROW_WIDTH / (CARD * row.length)))
          const base = Array.from({ length: copies }, () => row).flat()
          return (
            <ul key={i} className={'marquee flex w-max gap-5 ' + (i % 2 ? '' : 'marquee-rev')} style={{ ['--dur' as string]: 6 * base.length + 's' }}>
              {[...base, ...base].map((t, j) => <Card key={t.id + '-' + j} t={t} />)}
            </ul>
          )
        })}
      </div>
    </section>
  )
}
