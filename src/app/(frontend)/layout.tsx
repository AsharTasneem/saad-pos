import type { Metadata, Viewport } from 'next'
import { Inter, Inter_Tight, Plus_Jakarta_Sans } from 'next/font/google'
import type { ReactNode } from 'react'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { SmoothScroll } from '@/components/SmoothScroll'
import { getSettings, getTexts, isDraft } from '@/lib/data'
import { motionScript } from '@/lib/motion'
import { siteUrl } from '@/lib/site'
import './globals.css'

const head = Inter_Tight({ subsets: ['latin'], variable: '--font-inter-tight', display: 'swap' })
const body = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta', display: 'swap' })
const num = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings()
  return {
    metadataBase: new URL(siteUrl),
    title: { default: s.businessName + (s.tagline ? ': ' + s.tagline : ''), template: '%s · ' + s.businessName },
    description: s.defaultDescription ?? undefined,
    openGraph: { siteName: s.businessName, type: 'website' },
  }
}
export const viewport: Viewport = { themeColor: '#ffffff', width: 'device-width', initialScale: 1 }

export default async function FrontendLayout({ children }: { children: ReactNode }) {
  const [draft, t] = await Promise.all([isDraft(), getTexts()])
  return (
    // "js-motion" is in the server HTML so animated elements start hidden from the very first paint (no flash).
    // The inline script runs before paint: it keeps motion on (adds "motion-ready") or turns it off for reduced motion.
    <html lang="en" className={head.variable + ' ' + body.variable + ' ' + num.variable + ' js-motion'} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionScript }} />
        <noscript><style>{'html.js-motion [data-motion],html.js-motion [data-motion] :is(.ch,.wi,.mi){opacity:1!important;transform:none!important}'}</style></noscript>
      </head>
      <body>
        {t.skipToContent && <a href="#main" className="absolute left-3 top-3 z-[60] -translate-y-20 rounded-full bg-ink px-4 py-2.5 font-semibold text-white focus:translate-y-0">{t.skipToContent}</a>}
        <SmoothScroll />
        <Header />
        <main id="main">{children}</main>
        <Footer />
        {draft && (<><LivePreviewListener />{t.exitPreview && <a href="/exit-preview" className="fixed bottom-4 left-4 z-[60] rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white">{t.exitPreview}</a>}</>)}
      </body>
    </html>
  )
}
