import { Icon } from '@/components/ui/Icon'
import { getSettings } from '@/lib/data'
import { list, text } from '@/lib/cms'
import { telHref } from '@/lib/site'
import { chars, stagger } from '@/lib/motion'
import type { BlockOf } from './types'

export async function ContactInfoBlock(b: BlockOf<'contactInfo'>) {
  const s = await getSettings()
  const a = s.address
  const address = [a?.line1, a?.city, a?.region, a?.postalCode].filter(Boolean).join(', ')
  const view = (kind: string) => {
    const phone = text(s.phone), email = text(s.email)
    if (kind === 'phone') return { icon: 'phone', value: phone, href: phone ? telHref(phone) : undefined }
    if (kind === 'email') return { icon: 'mail', value: email, href: email ? 'mailto:' + email : undefined }
    if (kind === 'address') return { icon: 'map-pin', value: text(address), href: text(address) ? 'https://maps.google.com/?q=' + encodeURIComponent(address) : undefined }
    const hours = list(s.hours).filter((h) => text(h.days) && text(h.times)).map((h) => h.days + ': ' + h.times).join(' · ')
    return { icon: 'clock', value: text(hours), href: undefined }
  }
  // A card shows only when it has a label and the site settings hold a value for it.
  const rows = list(b.items).filter((it) => text(it.label)).map((it) => ({ it, v: view(it.kind) })).filter((r) => r.v.value)
  if (rows.length === 0) return null
  return (
    <section className="wrap -mt-10 pb-14 lg:-mt-[60px] lg:pb-20">
      {text(b.heading) && <h2 data-motion="chars" className="h-md mb-8 text-center">{chars(b.heading)}</h2>}
      <ul className={'grid gap-4 md:grid-cols-2 ' + (rows.length >= 3 ? 'lg:grid-cols-3' : '')}>
        {rows.map(({ it, v }, i) => (
          <li key={it.id} data-motion="up" data-delay={stagger(i)} className="relative flex min-h-[220px] flex-col justify-between rounded-2xl max-lg:items-center max-lg:text-center border border-[#e9eaeb] bg-white p-4 shadow-[0_1px_2px_rgba(10,13,18,0.05)]">
            <span className="grid size-10 place-items-center rounded-lg border border-[#e9eaeb] shadow-[0_1px_2px_rgba(10,13,18,0.05)]"><Icon name={v.icon} className="size-5" strokeWidth={1.5} /></span>
            <div>
              <p className="text-2xl font-medium leading-[1.2] tracking-[-0.03em] text-black">{it.label}</p>
              <p className="mt-1 text-sm">{v.href ? <a href={v.href} className="text-[#6941c6] hover:underline" target={it.kind === 'address' ? '_blank' : undefined} rel={it.kind === 'address' ? 'noopener noreferrer' : undefined}>{v.value}</a> : <span className="text-[#6941c6]">{v.value}</span>}</p>
              {text(it.note) && <p className="mt-1 text-xs text-body">{it.note}</p>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
