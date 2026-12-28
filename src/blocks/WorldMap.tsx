/* eslint-disable @next/next/no-img-element */
import { DottedMap } from '@/components/DottedMap'
import { CmsButton } from '@/components/ui/CmsLink'
import { chars, stagger } from '@/lib/motion'
import { list, text } from '@/lib/cms'
import { pic } from '@/lib/media'
import type { BlockOf } from './types'

/**
 * Dots on the map, each with a card. Heading above the map: on wide screens the cards sit on the map,
 * above-left of dots in the left half and above-right of the rest. Otherwise they are listed under the map.
 */
export function WorldMapBlock(b: BlockOf<'worldMap'>) {
  const side = b.layout === 'side'
  // Markers need a label and a position inside the map (0-100%).
  const inRange = (n: unknown) => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 100
  const markers = list(b.markers).filter((m) => text(m.label) && inRange(m.x) && inRange(m.y))
  const buttons = list(b.buttons).filter((x) => text(x.link?.label))
  const heading = text(b.heading)
  const intro = text(b.text)
  const img = pic(b.mapImage)
  const card = (m: (typeof markers)[number]) => (
    <>
      <span className="block text-lg font-medium leading-[1.333] tracking-[-0.01em] text-[#132c24]">{m.label}</span>
      {text(m.value) && <span className="mt-1.5 block text-[15px] leading-[1.4] text-[#5f6368]">{m.value}</span>}
    </>
  )
  const map = (
    <div>
      <div data-motion="up" className={'relative mx-auto w-full ' + (img ? '' : 'max-w-4xl')}>
        {img ? <img src={img.url} alt={img.alt} width={img.width ?? undefined} height={img.height ?? undefined} className="w-full" loading="lazy" /> : <DottedMap className="w-full" />}
        {markers.map((m, i) => (
          <div key={m.id} className="absolute size-5 -translate-x-1/2 -translate-y-1/2" style={{ left: m.x + '%', top: m.y + '%' }}>
            <span aria-hidden className="map-pulse absolute inset-0 rounded-full bg-[rgba(127,86,217,0.2)]" style={{ animationDelay: i * -0.45 + 's' }} />
            <span aria-hidden className="absolute left-[5px] top-[5px] size-2.5 rounded-full bg-[#7e56d8]" />
            {!side && (
              <div data-motion="soft" data-delay={stagger(i + 2, 0.12)} className={'absolute bottom-full hidden w-max max-w-[300px] rounded-[10px] bg-white p-[15px] text-left shadow-[0_16px_44px_rgba(0,0,0,0.11)] xl:block ' + ((m.x ?? 0) <= 50 ? 'right-full rounded-br-none' : 'left-full rounded-bl-none')}>
                {card(m)}
              </div>
            )}
          </div>
        ))}
      </div>
      {markers.length > 0 && (
        <ul className={'mt-8 grid gap-3 sm:grid-cols-2 ' + (side ? '' : 'xl:hidden')}>
          {markers.map((m, i) => <li key={m.id} data-motion="up" data-delay={stagger(i)} className="rounded-[10px] border border-[#ececf0] bg-white p-4">{card(m)}</li>)}
        </ul>
      )}
    </div>
  )
  return (
    <section className="wrap py-20 lg:pb-20 lg:pt-0">
      {side ? (
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.6fr]">
          <div>
            {heading && <h2 data-motion="chars" className="h-md">{chars(heading)}</h2>}
            {intro && <p data-motion="up" className="lead mt-4 max-w-sm">{intro}</p>}
            {buttons.length > 0 && <div className="mt-8 flex flex-wrap gap-3">{buttons.map((x) => <CmsButton key={x.id} link={x.link} />)}</div>}
          </div>
          {map}
        </div>
      ) : (
        <>
          {(heading || intro) && <div className="mx-auto mb-10 max-w-[640px] text-center sm:mb-14 xl:mb-20">
            {heading && <h2 data-motion="chars" className="h-lg">{chars(heading)}</h2>}
            {intro && <p data-motion="up" className="mx-auto mt-6 max-w-md text-base leading-[1.267] tracking-[0.01em] text-[#535862]">{intro}</p>}
          </div>}
          {map}
        </>
      )}
    </section>
  )
}
