'use client'

import { useRef } from 'react'

type Item = { id: string; question: string; answer: string }

const DURATION = 320
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'

/**
 * FAQ list built on native <details> (works before JavaScript loads). Once hydrated, opening and closing
 * animate the answer's height smoothly, the arrow turns at the same time, and only one answer stays open.
 */
export function FaqAccordion({ items }: { items: Item[] }) {
  const listRef = useRef<HTMLDivElement>(null)

  const animate = (d: HTMLDetailsElement, open: boolean) => {
    const panel = d.querySelector<HTMLElement>('[data-faq-panel]')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!panel || reduce) { d.open = open; return }
    panel.getAnimations().forEach((a) => a.cancel())
    if (open) {
      d.open = true
      d.dataset.state = 'open'
      const h = panel.scrollHeight
      panel.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: DURATION, easing: EASE })
    } else {
      d.dataset.state = 'closing'
      const h = panel.scrollHeight
      const a = panel.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: DURATION, easing: EASE, fill: 'forwards' })
      a.onfinish = () => { d.open = false; delete d.dataset.state; a.cancel() }
    }
  }

  const onClick = (e: React.MouseEvent<HTMLElement>) => {
    e.preventDefault()
    const d = e.currentTarget.parentElement as HTMLDetailsElement
    const opening = !d.open || d.dataset.state === 'closing'
    if (opening) listRef.current?.querySelectorAll<HTMLDetailsElement>('details[open]').forEach((o) => { if (o !== d && o.dataset.state !== 'closing') animate(o, false) })
    animate(d, opening)
  }

  return (
    <div ref={listRef} className="space-y-2">
      {items.map((f, i) => (
        <details key={f.id} data-motion="up" data-delay={String(Math.min(i, 6) * 0.08)} open={i === 0} className="group rounded-lg border border-[#e9eaeb] bg-white px-3 py-3 shadow-[0_1px_2px_rgba(10,13,18,0.04)] transition-colors duration-300 hover:border-[#d5d7da]">
          <summary onClick={onClick} className="flex cursor-pointer list-none items-center justify-between gap-6 text-base font-medium leading-[1.25] tracking-[-0.01em] text-[#0a0d12] [&::-webkit-details-marker]:hidden">
            <span>{f.question}</span>
            <svg viewBox="0 0 16 16" className="size-4 shrink-0 transition-transform duration-300 ease-out group-open:rotate-180 group-data-[state=closing]:rotate-0" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M4 6l4 4 4-4" /></svg>
          </summary>
          <div data-faq-panel className="overflow-hidden">
            <p className="pr-8 pt-3 text-sm leading-[1.4] tracking-[0.01em] text-[#535862]">{f.answer}</p>
          </div>
        </details>
      ))}
    </div>
  )
}
