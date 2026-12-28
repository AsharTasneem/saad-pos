'use client'

import { useEffect, useRef, useState } from 'react'

/** Words darken one by one as the paragraph scrolls through the viewport. */
export function TextRevealText({ lead, text, className = 'text-[clamp(1.5rem,2.6vw,2.15rem)] font-normal leading-[1.3] tracking-[-0.02em]' }: { lead?: string | null; text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const words = text.split(/\s+/).filter(Boolean)
  const [p, setP] = useState(1)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    const update = () => {
      raf = 0
      const el = ref.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      setP(Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35))))
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf) }
  }, [])

  return (
    <p ref={ref} className={className}>
      {lead && <span>{lead} </span>}
      {words.map((w, i) => (
        <span key={i} className="transition-colors duration-200" style={{ color: i / words.length < p ? '#000' : '#d5d7da' }}>{w} </span>
      ))}
    </p>
  )
}
