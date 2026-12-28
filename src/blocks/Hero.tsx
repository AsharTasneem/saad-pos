import { CmsButton } from '@/components/ui/CmsLink'
import { CmsMedia } from '@/components/ui/CmsMedia'
import { list, text } from '@/lib/cms'
import { pic, type Pic } from '@/lib/media'
import { chars } from '@/lib/motion'
import type { BlockOf } from './types'

export function HeroBlock(b: BlockOf<'hero'>) {
  const initials = (text(b.badgeInitials) ?? '').split(',').map((s) => s.trim()).filter(Boolean).slice(0, 3)
  const avatars = list(b.badgeAvatars).map(pic).filter((p): p is Pic => p !== null).slice(0, 3)
  const buttons = list(b.buttons).filter((x) => text(x.link?.label)).map((x) => <CmsButton key={x.id} link={x.link} />)
  const bg = pic(b.background)
  const badge = text(b.badge)
  const heading = text(b.heading)
  const body = text(b.text)

  if (b.variant === 'page') {
    // Inner pages, after the reference's inner pages: background picture (or dotted texture) under a centred
    // 60px heading; an optional picture floats in a frosted card over the background (Products page).
    return (
      <section className={'relative overflow-hidden ' + (b.showMedia ? 'lg:min-h-[900px]' : '')}>
        {bg ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={bg.url} alt="" aria-hidden className={'absolute inset-0 size-full object-cover ' + (b.showMedia ? 'object-bottom' : 'object-top')} fetchPriority="high" />
        ) : (
          <div aria-hidden className="dots-bg fade-down absolute inset-0" />
        )}
        <div className={'wrap relative text-center ' + (b.showMedia ? 'pb-16 pt-36 lg:pb-24 lg:pt-[150px]' : 'pb-20 pt-36 lg:pb-[110px] lg:pt-[160px]')}>
          {badge && <p data-motion="up" className="mx-auto mb-5 w-fit rounded-full border border-line bg-white px-3.5 py-1 text-sm">{badge}</p>}
          {heading && <h1 data-motion="up chars" data-delay="0.2" className="mx-auto max-w-[760px] text-[clamp(2.5rem,5vw,3.75rem)] font-semibold leading-[1.033] tracking-[-0.03em] text-[#0a0d12]">{chars(heading)}</h1>}
          {body && <p data-motion="up" data-delay="0.4" className="mx-auto mt-4 max-w-[560px] text-base leading-[1.267] tracking-[0.01em] text-[#535862]">{body}</p>}
          {buttons.length > 0 && <div data-motion="up" data-delay="0.55" className="mt-8 flex flex-wrap justify-center gap-3">{buttons}</div>}
          {b.showMedia && b.media && (
            <div data-motion="up" data-delay="0.7" className={'mx-auto mt-12 w-full lg:mt-[72px] ' + 'max-w-[540px]'}>
              <div className="grid min-h-[340px] place-items-center rounded-[28px] border border-white bg-white/45 p-6 shadow-[0_30px_60px_-30px_rgba(10,12,18,0.3)] backdrop-blur-[12px] sm:min-h-[380px] sm:p-8"><CmsMedia media={b.media} className="mx-auto w-full rounded-[20px]" /></div>
            </div>
          )}
        </div>
      </section>
    )
  }

  return (
    <section className={'relative flex min-h-[100svh] items-end overflow-hidden text-white lg:items-center ' + (bg ? 'bg-[#6f8fbe]' : 'hero-sky')}>
      {bg && (
        // eslint-disable-next-line @next/next/no-img-element
        <img data-motion="zoom" data-delay="0.5" src={bg.url} alt={bg.alt} className="absolute inset-0 size-full object-cover object-center lg:object-[70%_center]" fetchPriority="high" />
      )}
      <div className="wrap relative grid items-center gap-8 pb-16 pt-32 lg:grid-cols-12">
        <div className="relative z-10 max-lg:text-center lg:col-span-6">
          {(badge || initials.length > 0 || avatars.length > 0) && (
            <p data-motion="up" className="mb-5 flex items-center gap-3 text-xs tracking-[0.01em] max-lg:justify-center">
              {avatars.length > 0 ? (
                <span className="flex -space-x-2">
                  {avatars.map((m) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={m.url} src={m.url} alt="" className="size-8 rounded-full border-[1.5px] border-white object-cover" />
                  ))}
                </span>
              ) : initials.length > 0 && (
                <span className="flex -space-x-2">{initials.map((l, i) => (<span key={i} className="grid size-8 place-items-center rounded-full border-[1.5px] border-white bg-white/90 text-[0.7rem] font-semibold text-ink">{l}</span>))}</span>
              )}
              {badge && <><span className="text-[#f5a524]" aria-hidden>★</span><span className="text-white">{badge}</span></>}
            </p>
          )}
          {heading && <h1 data-motion="up chars" data-delay="0.2" className="max-w-[36rem] text-[clamp(2.6rem,5.2vw,4rem)] font-semibold text-white max-lg:mx-auto">{chars(heading)}</h1>}
          {body && <p data-motion="up chars" data-delay="0.5" className="mt-4 max-w-md text-lg leading-[1.27] text-[#f5f5f5] max-lg:mx-auto">{chars(body)}</p>}
          {buttons.length > 0 && <div data-motion="up" data-delay="0.7" className="mt-10 flex flex-wrap gap-3 max-lg:justify-center">{buttons}</div>}
        </div>
        {!bg && (
          <div data-motion="up" data-delay="0.5" className="relative lg:col-span-6">
            <div aria-hidden className="absolute -right-10 -top-10 size-[30rem] rounded-full bg-white/25 blur-3xl" />
            <div className="relative lg:scale-110"><CmsMedia media={b.media} /></div>
          </div>
        )}
      </div>
    </section>
  )
}
