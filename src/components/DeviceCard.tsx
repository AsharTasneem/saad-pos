import Link from 'next/link'
import { DevicePicture } from '@/components/DevicePicture'
import { text } from '@/lib/cms'
import type { Device } from '@/payload-types'

/** "Clover · Wireless / handheld": the brand and the device type. */
export const deviceKicker = (d: Device) =>
  [d.brand, d.kind].map((x) => (x && typeof x === 'object' ? text(x.name) : null)).filter(Boolean).join(' · ')

const linkCls = 'text-sm font-medium text-[#7e56d8] transition-colors hover:text-[#5f3dc4]'

/**
 * Device card after the reference Products page cards: soft grey card with a 1px rule, a white picture panel
 * on top, centred title and text below. The whole card opens the device page; the ask link sits above that.
 */
export function DeviceCard({ device: d, delay, detailsLabel, ask }: { device: Device; delay?: string; detailsLabel?: string | null; ask?: { href: string; label: string } | null }) {
  const kicker = deviceKicker(d)
  const summary = text(d.summary)
  return (
    <li data-motion="up" data-delay={delay} className="group relative flex flex-col rounded-[24px] border border-[#efefef] bg-[#fafafa] p-2.5 pb-7 transition-colors hover:border-[#dcd3f3]">
      <DevicePicture device={d} className="h-[260px] rounded-[18px]" imgClassName="max-h-[200px] transition-transform duration-500 ease-out-strong motion-safe:group-hover:scale-[1.04]" />
      <div className="flex flex-1 flex-col px-4 pt-6 text-center">
        {kicker && <p className="text-[0.8rem] font-medium tracking-[0.01em] text-[#6b7079]">{kicker}</p>}
        <h3 className="mt-2 text-xl font-medium leading-[1.2] tracking-[-0.02em] text-[#0a0d12]">
          <Link href={'/devices/' + d.slug} className="after:absolute after:inset-0 after:rounded-[24px]">{d.name}</Link>
        </h3>
        {summary ? <p className="mx-auto mt-2 max-w-[320px] flex-1 text-sm leading-[1.4] tracking-[0.01em] text-[#535862]">{summary}</p> : <span className="flex-1" />}
        {(detailsLabel || ask) && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            {detailsLabel && <span aria-hidden className={linkCls + ' group-hover:text-[#5f3dc4]'}>{detailsLabel}</span>}
            {ask && <Link href={ask.href} className="relative z-10 text-sm font-medium text-[#535862] underline-offset-4 hover:text-[#0a0d12] hover:underline">{ask.label}</Link>}
          </div>
        )}
      </div>
    </li>
  )
}
