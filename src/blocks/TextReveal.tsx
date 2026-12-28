/* eslint-disable @next/next/no-img-element */
import { TextRevealText } from '@/components/TextRevealText'
import { text } from '@/lib/cms'
import { pic } from '@/lib/media'
import type { BlockOf } from './types'

/** Reference About story: small landscape picture bottom-left, large paragraph on the right that darkens on scroll. */
export function TextRevealBlock(b: BlockOf<'textReveal'>) {
  const img = pic(b.image)
  const body = text(b.text)
  if (!body) return null
  return (
    <section className="wrap py-20 lg:py-[120px]">
      <div className="grid items-end gap-10 lg:grid-cols-[370px_minmax(0,1fr)] lg:gap-x-[150px]">
        <div className="order-2 lg:order-1">
          {img ? (
            <img src={img.url} alt={img.alt} className="aspect-[370/210] w-full rounded-xl object-cover" loading="lazy" />
          ) : (
            <div aria-hidden className="panel-warm aspect-[370/210] w-full rounded-xl" />
          )}
        </div>
        <div className="order-1 lg:order-2"><TextRevealText lead={text(b.lead)} text={body} className="text-[clamp(1.5rem,2.3vw,2rem)] font-normal leading-[1.375] tracking-[-0.02em] max-lg:text-center" /></div>
      </div>
    </section>
  )
}
