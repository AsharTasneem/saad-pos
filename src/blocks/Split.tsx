/* eslint-disable @next/next/no-img-element */
import { CmsButton } from '@/components/ui/CmsLink'
import { CmsMedia } from '@/components/ui/CmsMedia'
import { chars, stagger } from '@/lib/motion'
import { list, text } from '@/lib/cms'
import { pic } from '@/lib/media'
import type { BlockOf } from './types'

const Tick = () => (
  <svg viewBox="0 0 20 20" className="size-[22px] shrink-0 text-[#2b9d5f]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M2 10.5l3.2 3.2L12 7" /><path d="M8.5 13.2l.5.5L16 7" /></svg>
)

/** Frosted frame used on the reference for the floating picture (rgba white .34, 1px white rule, 12px blur). */
const glass = 'rounded-[28px] border border-white bg-white/[0.34] p-[15px] backdrop-blur-[12px]'

/**
 * Reference: white row (640px tall at 1320px), text column with 80px left padding, picture panel 612px wide.
 * Panel = background photo, with either dashboard cards or the uploaded picture in a frosted frame on top.
 */
export function SplitBlock(b: BlockOf<'split'>) {
  const left = b.mediaPosition === 'left'
  const bg = pic(b.background)
  const tick = pic(b.bulletIcon)
  // Dashboard cards need a label and a value; bullets and buttons need text.
  const cards = list(b.cards).filter((cd) => text(cd.label) && text(cd.value))
  const bullets = list(b.bullets).filter((x) => text(x.text))
  const buttons = list(b.buttons).filter((x) => text(x.link?.label))
  const upload = b.media?.source === 'upload' ? pic(b.media.image) : null
  const heading = text(b.heading)
  return (
    <section className="split-sec bg-[#f7f7f7] py-[30px]">
      <div className="wrap">
        <div className="grid overflow-hidden bg-white lg:min-h-[640px] lg:grid-cols-[minmax(0,1fr)_612px]">
          <div className={'flex flex-col justify-center px-6 py-14 max-lg:items-center max-lg:text-center sm:px-10 lg:py-[130px] lg:pl-20 lg:pr-0 ' + (left ? 'lg:order-2' : '')}>
            {heading && <h2 data-motion="chars" className="max-w-[480px] text-[clamp(2.2rem,4vw,3.375rem)] font-medium leading-[1.093] tracking-[-0.02em] text-black">{chars(heading)}</h2>}
            {text(b.text) && <p data-motion="up" className="mt-6 max-w-[446px] text-base leading-[1.267] tracking-[0.01em] text-[#535862]">{b.text}</p>}
            {bullets.length > 0 && (
              <ul data-motion="up" data-delay={stagger(1, 0.1)} className="mt-[17px] space-y-[15px] max-lg:text-left">
                {bullets.map((x) => (
                  <li key={x.id} className="flex items-center gap-2 text-base font-medium leading-[1.127] tracking-[-0.02em] text-black">
                    {tick ? <img src={tick.url} alt="" className="size-[22px] shrink-0" /> : <Tick />}{x.text}
                  </li>
                ))}
              </ul>
            )}
            {buttons.length > 0 && <div data-motion="up" data-delay={stagger(2, 0.1)} className="mt-8 flex flex-wrap gap-3 max-lg:justify-center">{buttons.map((x) => <CmsButton key={x.id} link={{ ...x.link, appearance: x.link.appearance ?? 'light' }} />)}</div>}
          </div>
          <div className={'relative grid min-h-[30rem] place-items-center overflow-hidden p-6 sm:p-[81px] lg:min-h-[640px] ' + (bg ? '' : 'panel-' + (b.panelColor ?? 'sky') + ' ') + (left ? 'lg:order-1' : '')}>
            {bg && <img src={bg.url} alt={bg.alt} className="absolute inset-0 size-full object-cover" loading="lazy" />}
            {cards.length > 0 ? (
              <div data-motion="up" className={'relative w-full max-w-[450px] ' + glass}>
                <ul className="grid grid-cols-2 gap-2">
                  {cards.map((cd) => {
                    const ic = pic(cd.icon)
                    return (
                      <li key={cd.id} className="flex aspect-[206/220] flex-col rounded-[26px] bg-white p-4 sm:p-6">
                        <span className="grid size-12 place-items-center rounded-full sm:size-[60px]" style={{ background: text(cd.iconBackground) ?? '#f4ebff' }}>{ic && <img src={ic.url} alt="" className="size-7 object-contain sm:size-8" />}</span>
                        <p className="mt-auto text-sm leading-[1.267] tracking-[0.01em] text-[#535862] sm:text-base">{cd.label}</p>
                        <p className="mt-2 text-2xl font-semibold leading-[1.133] tracking-[-0.03em] text-black sm:text-[2rem]">{cd.value}</p>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ) : upload ? (
              <div data-motion="up" className={'relative grid w-full max-w-[466px] place-items-center ' + glass}>
                <img src={upload.url} alt={upload.alt} width={upload.width ?? undefined} height={upload.height ?? undefined} className="w-full rounded-[16px]" style={upload.width ? { maxWidth: upload.width / 2 } : undefined} loading="lazy" />
              </div>
            ) : (
              <div data-motion="up" className={'relative grid min-h-[320px] w-full max-w-[466px] place-items-center ' + glass}><CmsMedia media={b.media} className="[&_img]:mx-auto [&_img]:max-h-[28rem] [&_img]:rounded-2xl" /></div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
