'use client'

import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { useEffect } from 'react'

/**
 * Smooth scrolling for the whole site (Lenis). Renders nothing; mounted once in the frontend layout.
 * Off for visitors who prefer reduced motion. Native scroll events still fire, so the scroll-based
 * text reveal and the "animate when in view" observer keep working unchanged.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({
      autoRaf: true,
      anchors: true, // in-page links such as "Skip to content" scroll smoothly
      allowNestedScroll: true, // scrollable areas inside the page keep their own native scroll
      stopInertiaOnNavigate: true, // no leftover glide when a link opens another page
    })
    return () => lenis.destroy()
  }, [])
  return null
}
