/* eslint-disable @next/next/no-img-element */
import { CmsButton } from '@/components/ui/CmsLink'
import { chars } from '@/lib/motion'
import { list, text } from '@/lib/cms'
import { pic } from '@/lib/media'
import type { BlockOf } from './types'

/** Reference: black band, full-bleed background picture, 64px white heading, 18px grey line, purple button. */
export function CtaBlock(b: BlockOf<'cta'>) {
  const dark = b.tone !== 'light'
  const bg = dark ? pic(b.background) : null
  const heading = text(b.heading)
  const buttons = list(b.buttons).filter((x) => text(x.link?.label))
  if (!heading && !text(b.text) && buttons.length === 0) return null
  return (
    <section className={'relative overflow-hidden ' + (dark ? 'bg-black text-white' : 'bg-soft')}>
      {bg ? (
        <img src={bg.url} alt="" aria-hidden className="absolute inset-0 size-full object-cover" loading="lazy" />
      ) : (
        dark && <div aria-hidden className="absolute inset-0 opacity-30 [background-image:radial-gradient(rgba(255,255,255,0.35)_1px,transparent_1px)] [background-size:6px_6px]" />
      )}
      <div className="wrap relative pb-20 pt-24 text-center lg:pb-[83px] lg:pt-[116px]">
        {heading && <h2 data-motion="chars" className={'mx-auto max-w-[721px] text-[clamp(2.4rem,4.5vw,4rem)] font-semibold leading-[0.985] tracking-[-0.02em] ' + (dark ? 'text-white' : '')}>{chars(heading)}</h2>}
        {text(b.text) && <p data-motion="up" className={'mx-auto mt-6 max-w-[721px] text-lg leading-[1.267] ' + (dark ? 'text-[#bebebe]' : 'text-muted')}>{b.text}</p>}
        {buttons.length > 0 && <div data-motion="up" data-delay="0.15" className="mt-[54px] flex flex-wrap justify-center gap-3">{buttons.map((x) => <CmsButton key={x.id} link={{ ...x.link, appearance: x.link.appearance ?? 'accent' }} />)}</div>}
      </div>
    </section>
  )
}
