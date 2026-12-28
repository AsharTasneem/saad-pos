import Link from 'next/link'
import { LogoMark } from '@/components/Logo'
import { chars, stagger } from '@/lib/motion'
import { list, text } from '@/lib/cms'
import { linkHref } from '@/lib/links'
import { pic } from '@/lib/media'
import type { BlockOf } from './types'

export function LogoGridBlock(b: BlockOf<'logoGrid'>) {
  const icons = b.style === 'icons'
  const items = list(b.items).filter((it) => text(it.name))
  if (items.length === 0) return null
  return (
    <section className="wrap py-20 lg:py-[120px]">
      {(text(b.heading) || text(b.text)) && (
        <div className="mx-auto mb-12 max-w-[640px] text-center lg:mb-[60px]">
          {text(b.heading) && <h2 data-motion="chars" className="h-lg">{chars(b.heading)}</h2>}
          {text(b.text) && <p data-motion="up" className="lead mx-auto mt-4 max-w-md">{b.text}</p>}
        </div>
      )}
      <ul className={icons ? 'mx-auto flex max-w-4xl flex-wrap justify-center gap-5 lg:gap-8' : 'grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5'}>
        {items.map((it, i) => {
          const logo = pic(it.logo)
          const inner = logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo.url} alt={it.name} className={icons ? 'size-9 object-contain' : 'max-h-7 w-auto object-contain'} loading="lazy" />
          ) : icons ? (
            <span className="font-head text-lg font-semibold tracking-tight">{it.name.slice(0, 2)}</span>
          ) : (
            <span className="inline-flex items-center gap-2 font-head text-lg font-semibold tracking-[-0.03em] text-[#717680]"><LogoMark className="size-5 text-[#717680]" />{it.name}</span>
          )
          const cls = icons
            ? 'grid size-20 place-items-center rounded-2xl border border-line bg-white shadow-[0_8px_20px_-14px_rgba(0,0,0,0.35)]'
            : 'flex h-[84px] items-center justify-center rounded-2xl bg-[#f5f5f5] px-4 [&_img]:opacity-70'
          return <li key={it.id} data-motion="up" data-delay={stagger(i, 0.06, 10)}>{linkHref(it.link as never) ? <Link href={linkHref(it.link as never)!} target={it.link?.newTab ? '_blank' : undefined} rel={it.link?.newTab ? 'noopener noreferrer' : undefined} title={it.name} className={cls + ' transition-colors hover:border-ink/25'}>{inner}</Link> : <div title={it.name} className={cls}>{inner}</div>}</li>
        })}
      </ul>
    </section>
  )
}
