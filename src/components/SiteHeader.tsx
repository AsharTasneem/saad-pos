'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import type { Media } from '@/payload-types'
import { ButtonFace } from './ui/ButtonFace'
import { Icon } from './ui/Icon'
import { Logo } from './Logo'

export type NavLeaf = { label: string; href: string; newTab: boolean }
export type NavItem = NavLeaf & { icon?: string; children: (NavLeaf & { children: NavLeaf[] })[] }

function A({ item, className, children }: { item: NavLeaf; className?: string; children?: React.ReactNode }) {
  const ext = /^(https?:|mailto:|tel:)/.test(item.href)
  const body = children ?? item.label
  return ext || item.newTab
    ? <a href={item.href} className={className} target={item.newTab ? '_blank' : undefined} rel={item.newTab ? 'noopener noreferrer' : undefined}>{body}</a>
    : <Link href={item.href} className={className}>{body}</Link>
}

function Dots() {
  return <span aria-hidden className="menu-dots grid grid-cols-3 gap-[3px]">{Array.from({ length: 9 }).map((_, i) => (<i key={i} className="size-[4px] rounded-full bg-current" />))}</span>
}

export function SiteHeader({ logoText, logo, items, cta, announcement, promo, menuLabel, closeLabel, homeLabel = '', navLabel = '', submenuLabel = '' }: {
  logoText: string; logo?: Media | number | string | null; items: NavItem[]
  cta: (NavLeaf & { appearance: string }) | null
  announcement: { text: string; href?: string; label?: string } | null
  promo: { heading: string; href: string; image: { url: string; alt: string } | null } | null
  menuLabel: string; closeLabel: string; homeLabel?: string; navLabel?: string; submenuLabel?: string
}) {
  const [open, setOpen] = useState(false)
  const [expanded, setExpanded] = useState<string | null>(null)
  const pathname = usePathname()
  const wrap = useRef<HTMLDivElement>(null)
  const btn = useRef<HTMLElement>(null)
  const list = Array.isArray(items) ? items : []
  const hasMenu = list.length > 0 || Boolean(cta) || Boolean(promo)

  useEffect(() => { setOpen(false); setExpanded(null) }, [pathname])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus() } }
    const onDown = (e: MouseEvent) => { if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onDown)
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onDown) }
  }, [open])

  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-50 px-5 pt-5 lg:pt-10">
      {announcement && (
        <p className="pointer-events-auto mx-auto mb-3 w-fit max-w-full rounded-full bg-ink px-4 py-1.5 text-center text-sm text-white">
          {announcement.text}{announcement.href && announcement.label && <> <a href={announcement.href} className="font-semibold underline underline-offset-4">{announcement.label}</a></>}
        </p>
      )}
      <div ref={wrap} className="pointer-events-auto relative mx-auto w-full max-w-[40.5rem]">
        <div className="flex h-[3.25rem] items-center justify-between rounded-xl border border-[#eae9e9] bg-white px-1.5">
          <Link href="/" aria-label={homeLabel || logoText || undefined} className="rounded-md px-1"><Logo text={logoText} image={logo} /></Link>
          <div className="flex items-center gap-2">
            {cta && <A item={cta} className={'btn hidden !h-10 !pl-4 !pr-4 !text-sm sm:inline-flex btn-' + cta.appearance} />}
            {/* Native <details>: the menu opens on tap even before the page's JavaScript has loaded (or if it never does).
                React keeps its state in sync through onToggle and adds Escape / tap-outside closing once hydrated. */}
            {hasMenu && (
              <details open={open} onToggle={(e) => setOpen((e.currentTarget as HTMLDetailsElement).open)} className="menu group">
                <summary ref={btn} aria-controls="site-menu" aria-label={(open ? closeLabel : menuLabel) || undefined}
                  className="grid size-10 cursor-pointer list-none place-items-center rounded-lg bg-[#f0f0f0] text-ink transition-colors duration-200 hover:bg-[#e6e6e6] group-open:bg-brand group-open:text-white [&::-webkit-details-marker]:hidden">
                  <Dots />
                </summary>
          <div id="site-menu" className="absolute left-1/2 top-[calc(100%+0.6rem)] w-[min(36rem,calc(100vw-2.5rem))] -translate-x-1/2 rounded-xl bg-white p-2 shadow-[0_30px_70px_-25px_rgba(10,12,18,0.45)] ring-1 ring-black/5">
            <div className={'grid gap-2 ' + (promo ? 'sm:grid-cols-[1fr_1.1fr]' : '')}>
              <nav aria-label={navLabel || undefined}>
                <ul className="space-y-1.5">
                  {list.map((it, i) => {
                    const order = { '--i': i } as React.CSSProperties
                    const row = 'flex min-h-[3.25rem] flex-1 items-center gap-2.5 rounded-lg bg-soft px-3 text-[0.95rem] font-medium text-ink transition-colors hover:bg-[#ececec]'
                    const inner = <><Icon name={it.icon} className="size-[1.15rem] text-ink/80" strokeWidth={1.5} /><span>{it.label}</span></>
                    const kids = Array.isArray(it.children) ? it.children : []
                    if (kids.length === 0) return <li key={it.label} className="menu-item" style={order}><div className="flex items-stretch gap-1"><A item={it} className={row}>{inner}</A></div></li>
                    // Native <details> again: the sub-menu opens on tap even before the page's JavaScript has loaded.
                    return (
                      <li key={it.label} className="menu-item" style={order}>
                        <details open={expanded === it.label} onToggle={(e) => { const o = (e.currentTarget as HTMLDetailsElement).open; setExpanded((v) => (o ? it.label : v === it.label ? null : v)) }} className="submenu group/sub">
                          <summary className="flex cursor-pointer list-none items-stretch gap-1 [&::-webkit-details-marker]:hidden" aria-label={submenuLabel ? submenuLabel + ' ' + it.label : undefined}>
                            <A item={it} className={row}>{inner}</A>
                            <span aria-hidden className="grid w-11 place-items-center rounded-lg bg-soft transition-colors hover:bg-[#ececec]">
                              <svg viewBox="0 0 16 16" className="size-4 transition-transform duration-300 ease-out-strong group-open/sub:rotate-180" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 6l4 4 4-4" /></svg>
                            </span>
                          </summary>
                          <ul className="space-y-1 pl-3 pt-1.5">
                            {kids.map((c, k) => (
                              <li key={c.label} className="submenu-item" style={{ '--i': k } as React.CSSProperties}>
                                <A item={c} className="block rounded-lg px-3 py-2 text-[0.92rem] font-medium hover:bg-soft">{c.label}</A>
                                {Array.isArray(c.children) && c.children.length > 0 && (
                                  <ul className="mb-1 ml-3 flex flex-wrap gap-1.5 pl-3">
                                    {c.children.map((g) => (<li key={g.label}><A item={g} className="inline-block rounded-full border border-line px-3 py-1 text-[0.8rem] text-body hover:border-ink/30 hover:text-ink" /></li>))}
                                  </ul>
                                )}
                              </li>
                            ))}
                          </ul>
                        </details>
                      </li>
                    )
                  })}
                </ul>
                {cta && <A item={cta} className={'btn mt-2 !h-11 w-full justify-between !text-[0.95rem] sm:hidden btn-' + cta.appearance}><ButtonFace label={cta.label} chipClassName="!size-9" /></A>}
              </nav>
              {promo && (
                <Link href={promo.href} style={{ '--i': 2 } as React.CSSProperties} className="menu-item group/promo relative block min-h-[11rem] overflow-hidden rounded-lg sm:min-h-[17.5rem]">
                  {promo.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={promo.image.url} alt={promo.image.alt} className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover/promo:scale-[1.03]" />
                  ) : (
                    <span aria-hidden className="hero-sky absolute inset-0" />
                  )}
                  <span className="relative block max-w-[15rem] p-5 font-head text-2xl font-medium leading-[1.1] tracking-[-0.03em] text-white">{promo.heading}</span>
                </Link>
              )}
            </div>
          </div>
              </details>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
