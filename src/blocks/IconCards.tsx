/* eslint-disable @next/next/no-img-element */
import Link from 'next/link'
import { Icon } from '@/components/ui/Icon'
import { chars, stagger } from '@/lib/motion'
import { list, text } from '@/lib/cms'
import { linkHref } from '@/lib/links'
import { pic } from '@/lib/media'
import type { BlockOf } from './types'

const grid = { '2': 'md:grid-cols-2', '3': 'md:grid-cols-2 lg:grid-cols-3', '4': 'sm:grid-cols-2 lg:grid-cols-4' } as const
const tones = ['bg-[#fff1e6] text-[#e8743b]', 'bg-[#e6f7ee] text-[#239a5b]', 'bg-[#f1e9ff] text-[#8b4fd8]', 'bg-[#e8f0ff] text-[#2f6fe4]']

/**
 * Large: reference "Your path" cards (427 x 292, #f5f5f5, 30px radius, 60px white icon tile).
 * Compact: reference map cards (321 x 221, #f7f7f7, 24px radius, 44px white icon circle).
 */
export function IconCardsBlock(b: BlockOf<'iconCards'>) {
  const large = b.style !== 'compact'
  const items = list(b.items).filter((it) => text(it.title))
  if (items.length === 0) return null
  const heading = text(b.heading)
  const intro = text(b.text)
  return (
    <section className={'wrap ' + (large ? 'py-20 lg:py-[120px]' : 'py-16 lg:py-20')}>
      {(heading || intro) && (
        <div className={'mx-auto mb-12 max-w-[600px] text-center lg:mb-[60px] ' + (large ? '' : 'internal:mx-0 internal:max-w-none internal:text-left max-lg:text-center! max-lg:mx-auto! internal:lg:flex internal:lg:items-end internal:lg:justify-between internal:lg:gap-10')}>
          {heading && <h2 data-motion="chars" className={'h-lg ' + (large ? '' : 'internal:max-w-[520px]')}>{chars(heading)}</h2>}
          {intro && <p data-motion="up" className={'mx-auto mt-6 max-w-[529px] text-base leading-[1.267] tracking-[0.01em] text-[#535862] ' + (large ? '' : 'internal:mx-0 internal:max-w-[330px] internal:text-sm max-lg:mx-auto! lg:internal:mb-2')}>{intro}</p>}
        </div>
      )}
      <ul className={'grid ' + (large ? 'gap-5 ' : 'gap-3 internal:gap-x-8 internal:gap-y-12 ') + grid[(b.columns ?? '3') as keyof typeof grid]}>
        {items.map((it, i) => {
          const img = pic(it.iconImage)
          const iconName = text(it.icon)
          const inner = large ? (
            <>
              {(img || iconName) && (
                <span className="mx-auto grid size-[60px] place-items-center rounded-[15px] bg-white">
                  {img ? <img src={img.url} alt="" className="max-h-[39px] w-[30px] object-contain" /> : <Icon name={iconName} className="size-7" strokeWidth={1.4} />}
                </span>
              )}
              <h3 className="mt-10 text-2xl font-medium leading-[1.033] tracking-[-0.03em] text-black">{it.title}</h3>
              {text(it.text) && <p className="mx-auto mt-2.5 max-w-[357px] text-base leading-[1.267] tracking-[0.01em] text-[#717680]">{it.text}</p>}
            </>
          ) : (
            <>
              {img ? (
                <span className="grid size-11 place-items-center rounded-full bg-white p-2.5"><img src={img.url} alt="" className="size-6 object-contain" /></span>
              ) : iconName && (
                <span className={'grid size-11 place-items-center rounded-full internal:size-7 internal:place-items-start max-lg:place-items-center! internal:bg-transparent! internal:text-[#0a0d12]! ' + tones[i % tones.length]}><Icon name={iconName} className="size-5 internal:size-7" strokeWidth={1.7} /></span>
              )}
              <h3 className="mt-auto pt-14 text-lg font-medium leading-[1.333] tracking-[-0.01em] text-[#252b37] internal:mt-8 internal:pt-0 internal:text-base internal:text-black">{it.title}</h3>
              {text(it.text) && <p className="mt-2.5 text-base leading-[1.267] tracking-[0.01em] text-[#252b37] internal:mt-2 internal:text-sm internal:text-[#535862]">{it.text}</p>}
            </>
          )
          const cls = large
            ? 'block h-full rounded-[30px] bg-[#f5f5f5] px-[35px] pb-[58px] pt-[58px] text-center lg:min-h-[292px]'
            : 'flex h-full min-h-[221px] flex-col rounded-3xl bg-[#f7f7f7] p-4 max-lg:items-center max-lg:text-center internal:min-h-0 internal:rounded-none internal:bg-transparent internal:p-0'
          return <li key={it.id} data-motion="up" data-delay={stagger(i)}>{linkHref(it.link as never) ? <Link href={linkHref(it.link as never)!} target={it.link?.newTab ? '_blank' : undefined} rel={it.link?.newTab ? 'noopener noreferrer' : undefined} className={cls + ' transition-colors hover:bg-[#efefef]'}>{inner}</Link> : <div className={cls}>{inner}</div>}</li>
        })}
      </ul>
    </section>
  )
}
