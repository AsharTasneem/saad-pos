import { list, text } from '@/lib/cms'
import { getHeader, getTexts } from '@/lib/data'
import { hrefOf } from '@/lib/links'
import { pic } from '@/lib/media'
import { SiteHeader, type NavItem, type NavLeaf } from './SiteHeader'

type LinkLike = { label?: string | null; newTab?: boolean | null } & Record<string, unknown>

/** A link becomes a nav entry only when it has a label and resolves to a real address. */
function toItem(l: LinkLike | null | undefined): NavLeaf | null {
  if (!l || !text(l.label)) return null
  const href = hrefOf(l as never)
  if (!text(href) || href === '#') return null
  return { label: l.label as string, href, newTab: Boolean(l.newTab) }
}

export async function Header() {
  const [h, t] = await Promise.all([getHeader(), getTexts()])
  const items: NavItem[] = list(h.navItems).flatMap((n) => {
    const top = toItem(n.link)
    if (!top) return []
    const children = list(n.children).flatMap((c) => {
      const child = toItem(c.link)
      if (!child) return []
      const sub = list(c.subItems).map((g) => toItem(g.link)).filter((g): g is NavLeaf => g !== null)
      return [{ ...child, children: sub }]
    })
    return [{ ...top, icon: text(n.icon) ?? undefined, children }]
  })
  const ctaLink = h.cta?.enabled ? toItem(h.cta.link) : null
  const cta = ctaLink ? { ...ctaLink, appearance: text(h.cta?.link?.appearance) ?? 'dark' } : null
  const annLink = toItem(h.announcement?.link)
  const ann = h.announcement?.enabled && text(h.announcement.text) ? { text: h.announcement.text as string, href: annLink?.href, label: annLink?.label } : null
  const promoImg = pic(h.promo?.image)
  const promoHref = hrefOf(h.promo?.link as never)
  const promo = h.promo?.enabled && text(h.promo.heading) && promoHref !== '#' ? { heading: h.promo.heading as string, href: promoHref, image: promoImg ? { url: promoImg.url, alt: promoImg.alt } : null } : null
  return <SiteHeader logoText={text(h.logoText) ?? ''} logo={h.logo} items={items} cta={cta} announcement={ann} promo={promo} menuLabel={text(h.menuLabel) ?? ''} closeLabel={text(h.closeLabel) ?? ''} homeLabel={t.homeLink} navLabel={t.mainNav} submenuLabel={t.submenuToggle} />
}
