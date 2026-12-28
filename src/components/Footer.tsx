import Link from 'next/link'
import { DynamicForm } from '@/components/DynamicForm'
import { CmsTextLink } from '@/components/ui/CmsLink'
import { Logo, LogoMark } from '@/components/Logo'
import { getFooter, getHeader, getSettings, getTexts } from '@/lib/data'
import { hasItems, list, text } from '@/lib/cms'
import { pic } from '@/lib/media'
import { linkHref } from '@/lib/links'
import { telHref } from '@/lib/site'

const glyph: Record<string, React.ReactNode> = {
  instagram: <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.3" cy="6.7" r="0.8" fill="currentColor" /></svg>,
  x: <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M4.5 4.5l15 15M19.5 4.5l-15 15" /></svg>,
  linkedin: <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M5 10v9M5 5.5v.5M10 19v-9M10 13.5c0-2 1.5-3.5 3.5-3.5S17 11.5 17 13.5V19" /></svg>,
  facebook: <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M14.5 8H13a2 2 0 0 0-2 2v10M8.5 13h6" /></svg>,
  youtube: <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="5.5" width="18" height="13" rx="4" /><path d="M10 9v6l5-3z" fill="currentColor" /></svg>,
}

export async function Footer() {
  const [f, h, s, t] = await Promise.all([getFooter(), getHeader(), getSettings(), getTexts()])
  const nl = f.newsletter
  const form = nl?.enabled && nl.form && typeof nl.form === 'object' && hasItems(nl.form.fields) ? nl.form : null
  const a = s.address
  const address = [a?.line1, a?.city, a?.region, a?.postalCode].filter(Boolean).join(', ')
  const year = new Date().getFullYear()
  // Only columns with a heading and at least one link that has a label.
  const cols = list(f.columns).map((c) => ({ ...c, links: list(c.links).filter((l) => text(l.link?.label)) })).filter((c) => text(c.heading) && c.links.length > 0)
  const phone = f.contact?.showPhone ? text(s.phone) : null
  const email = f.contact?.showEmail ? text(s.email) : null
  const addr = f.contact?.showAddress ? text(address) : null
  const showContact = Boolean(f.contact && text(f.contact.heading) && (phone || email || addr))
  const legal = list(f.legalLinks).filter((l) => text(l.link?.label))
  const social = list(f.social).map((x) => ({ ...x, href: linkHref(x.link as never) })).filter((x) => x.href && x.platform in glyph)
  // The footer's own (light) logo, else the header's, else the built-in white mark.
  const footerLogo = pic(f.logo) ? f.logo : h.logo
  const logo = pic(footerLogo)
  const copyright = text(f.copyright) ? f.copyright!.replace('{year}', String(year)) : null
  return (
    <footer className="bg-black text-white">
      <div className="wrap flex flex-col gap-10 pb-10 pt-16 lg:block lg:pt-[120px]">
        {/* Phones and tablets: compact brand at the top (the large mark is used on desktop only). */}
        <Link href="/" aria-label={t.homeLink || text(h.logoText) || undefined} className="order-1 w-fit lg:hidden">
          <Logo text={text(h.logoText) ?? ''} image={footerLogo} light />
        </Link>
        {(cols.length > 0 || showContact) && (
          <div className="order-3 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:flex lg:justify-between lg:gap-10">
            {cols.map((c) => (
              <nav key={c.id} aria-label={c.heading} className="lg:w-[172px]">
                <h2 className="font-head text-base font-medium leading-[1.127] tracking-[-0.02em]">{c.heading}</h2>
                <ul className="mt-[14px] space-y-[14px] text-sm font-medium leading-[1.367] tracking-[0.01em] text-[#a3a7ae]">
                  {c.links.map((l) => (<li key={l.id}><CmsTextLink link={l.link} className="transition-colors hover:text-white" /></li>))}
                </ul>
              </nav>
            ))}
            {showContact && (
              <div className="max-sm:col-span-2 lg:w-[172px]">
                <h2 className="font-head text-base font-medium leading-[1.127] tracking-[-0.02em]">{f.contact!.heading}</h2>
                <ul className="mt-[14px] space-y-[14px] whitespace-nowrap text-sm font-medium leading-[1.367] tracking-[0.01em] text-[#a3a7ae]">
                  {phone && <li><a href={telHref(phone)} className="hover:text-white">{phone}</a></li>}
                  {email && <li><a href={'mailto:' + email} className="hover:text-white">{email}</a></li>}
                  {addr && <li>{addr}</li>}
                </ul>
              </div>
            )}
          </div>
        )}

        <div className="order-2 grid grid-cols-[minmax(0,1fr)] items-end gap-12 lg:mt-6 lg:grid-cols-2">
          <Link href="/" aria-label={t.homeLink || text(h.logoText) || undefined} className="hidden w-fit lg:block">
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo.url} alt="" className="h-48 w-auto max-w-full object-contain object-left-bottom" />
            ) : (
              <LogoMark className="size-[192px] text-white" />
            )}
          </Link>
          {form && (
            <div className="w-full min-w-0 max-lg:rounded-2xl max-lg:border max-lg:border-white/10 max-lg:bg-white/[0.04] max-lg:p-6 lg:max-w-[449px] lg:justify-self-end">
              {text(nl?.heading) && <h2 className="font-head text-[2rem] font-medium leading-[1.133] tracking-[-0.03em]">{nl!.heading}</h2>}
              {text(nl?.text) && <p className="mt-6 text-base leading-[1.267] tracking-[0.01em] text-[#a4a7ae]">{nl!.text}</p>}
              <div className={text(nl?.heading) || text(nl?.text) ? 'mt-4' : ''}><DynamicForm form={form} variant="inline" referenceLabel={t.formReference} trapLabel={t.spamTrap} /></div>
              {text(nl?.note) && <p className="mt-3 text-xs leading-[1.367] tracking-[0.01em] text-[#a4a7ae]">{nl!.note}</p>}
            </div>
          )}
        </div>

        <div className="order-4 grid items-center gap-5 border-t border-white/10 pt-8 text-sm font-medium tracking-[0.01em] text-[#a4a7ae] max-md:text-center md:grid-cols-3 lg:mt-6 lg:border-t-0 lg:pt-0">
          {/* Empty cells keep the three-column alignment when one of them has nothing to show. */}
          <div className="max-md:order-3">{copyright && <p>{copyright}</p>}</div>
          <div className="max-md:order-2">{legal.length > 0 && <ul className="flex flex-wrap gap-x-5 gap-y-2 max-md:justify-center md:justify-center">{legal.map((l) => (<li key={l.id}><CmsTextLink link={l.link} className="hover:text-white" /></li>))}</ul>}</div>
          <div className="max-md:order-1">
            {social.length > 0 && (
              <ul className="flex gap-3 max-md:justify-center md:justify-end">
                {social.map((x) => (<li key={x.id}><a href={x.href!} aria-label={text(x.label) ?? x.platform} target="_blank" rel="noopener noreferrer" className="grid size-9 place-items-center text-white/85 transition-colors hover:text-white">{glyph[x.platform]}</a></li>))}
              </ul>
            )}
          </div>
        </div>
        {text(f.disclaimer) && <p className="order-5 max-w-4xl text-xs text-white/70 max-lg:mx-auto max-lg:text-center lg:mt-8">{f.disclaimer}</p>}
      </div>
    </footer>
  )
}
