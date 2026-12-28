import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getPayload } from 'payload'

// Load Payload's packages before the config: importing the config first can stall under tsx
// (an import cycle with a top-level await), and the script then exits without doing anything.
for (const m of ['@payloadcms/db-sqlite', '@payloadcms/db-postgres', '@payloadcms/richtext-lexical', '@payloadcms/email-resend', 'sharp']) await import(m)
const config = (await import('../src/payload.config')).default

/**
 * Adds the reference-design pictures to the media library and attaches them to the
 * existing pages and articles. Only picture fields change; text is left as it is.
 * Safe to run more than once: pictures already in the library are reused.
 *
 *   pnpm assets:reference
 */
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'assets', 'reference')
const payload = await getPayload({ config })

async function media(file: string, alt: string) {
  const name = file.split('/').pop() as string
  const found = await payload.find({ collection: 'media', where: { filename: { equals: name } }, limit: 1 })
  if (found.docs[0]) return found.docs[0].id
  const doc = await payload.create({ collection: 'media', data: { alt }, filePath: path.join(dir, file) })
  return doc.id
}

const img = {
  hero: await media('hero-person.webp', 'Smiling person holding a phone against a blue sky'),
  stats: await media('stats-motion.webp', 'Abstract motion-blurred landscape in orange and teal'),
  splitA: await media('split-hands.webp', 'Two hands holding a parcel against a pale blue background'),
  splitB: await media('split-person.webp', 'Smiling person in a striped jumper holding a phone'),
  avatars: [
    await media('hero-avatar-1.webp', 'Customer portrait'),
    await media('hero-avatar-2.webp', 'Customer portrait'),
    await media('hero-avatar-3.webp', 'Customer portrait'),
  ],
  orbit: [
    await media('tile-orbit-arc.webp', 'Soft white arc'),
    await media('tile-orbit-logo-1.svg', 'Partner logo'),
    await media('tile-orbit-logo-2.svg', 'Partner logo'),
    await media('tile-orbit-logo-3.svg', 'Partner logo'),
    await media('tile-orbit-logo-4.svg', 'Partner logo'),
    await media('tile-orbit-logo-5.svg', 'Partner logo'),
  ],
  slide: [await media('tile-instore-illustration.svg', 'Line drawing of a phone, a card and coins'), await media('tile-instore-goal.png', 'Savings goal card')],
  phone: [await media('tile-mobile-phone.svg', 'Phone showing team activity'), await media('tile-mobile-fee.png', 'Fee and rate card'), await media('tile-mobile-send.png', 'Amount to send card'), await media('tile-mobile-currency.png', 'Currency picker')],
  qr: [await media('tile-qr-code.png', 'QR code'), await media('tile-qr-avatars.png', 'Customer avatars')],
  statsIcon: await media('stats-icon.svg', 'Lightning bolt'),
  tick: await media('tick-double.svg', 'Green double tick'),
  checkout: await media('split-checkout.webp', 'Checkout form with card and billing fields'),
  dash: {
    upcoming: await media('dash-upcoming.svg', 'Calendar icon'),
    completed: await media('dash-completed.svg', 'Check badge icon'),
    cancelled: await media('dash-cancelled.svg', 'Cross icon'),
    revenue: await media('dash-revenue.svg', 'Coins icon'),
  },
  cardIcons: [
    await media('icon-card.svg', 'Card icon'), await media('icon-shield.svg', 'Shield icon'), await media('icon-chart.svg', 'Chart icon'),
    await media('icon-globe.svg', 'Globe icon'), await media('icon-code.svg', 'Code icon'), await media('icon-bolt.svg', 'Lightning icon'),
  ],
  steps: [await media('step-1.svg', 'Code icon'), await media('step-2.svg', 'Dashboard icon'), await media('step-3.svg', 'Settings icon'), await media('step-4.svg', 'Rocket icon')],
  map: await media('map-dotted.webp', 'Dotted world map'),
  ctaBg: await media('cta-background.webp', 'Dark dotted texture'),
  innerField: await media('inner-hero-field.webp', 'Soft field of yellow grass fading to white'),
  innerTexture: await media('inner-hero-texture.webp', 'Light grey dotted texture'),
  aboutStory: await media('about-story.webp', 'Two colleagues looking at a tablet by a window'),
  aboutMission: await media('about-mission.webp', 'Glowing stairway rising towards a ring of light'),
  solutionsCard: await media('solutions-hero-card.webp', 'Payment card showing an amount sent in pounds and received in dollars'),
  solutionsPartner: await media('solutions-partner.webp', 'Woman checking her phone on a city street'),
  panelAccounting: await media('panel-accounting.webp', 'Smiling man reading his phone outside a shop'),
  // The former built-in illustrations, now ordinary uploads (drawn once from the code, 2x size).
  drawing: {
    phone: await media('drawings/drawing-phone.png', "Phone showing today's sales and recent payments"),
    terminal: await media('drawings/drawing-terminal.png', 'Card terminal showing a total, ready to tap, insert or swipe'),
    dashboard: await media('drawings/drawing-dashboard.png', 'Dashboard cards for upcoming, completed and cancelled payments and revenue'),
    checkout: await media('drawings/drawing-checkout.png', 'Online checkout form with email, card details and a pay button'),
    qr: await media('drawings/drawing-qr.png', 'QR code to scan and pay'),
    orbit: await media('drawings/drawing-orbit.png', 'Partner logos around the platform mark'),
    goal: await media('drawings/drawing-goal.png', 'Savings goal card with progress'),
    atm: await media('drawings/drawing-atm.png', 'In-store ATM screen offering a cash withdrawal'),
    ledger: await media('drawings/drawing-ledger.png', 'Monthly ledger with reconciled sales and costs'),
    devices: await media('drawings/drawing-devices.png', 'Card reader, terminal and tablet'),
  } as Record<string, number | string>,
  blog: [
    await media('blog-1.webp', 'Person working on a laptop in a bean bag chair'),
    await media('blog-2.webp', 'Desk with a notebook, coffee and pinned notes'),
    await media('blog-3.webp', 'Hand holding a card next to a laptop'),
    await media('blog-4.webp', 'Smiling person using a phone on a city street'),
  ],
}
const upload = (id: number | string) => ({ source: 'upload', image: id })

type Block = Record<string, unknown> & { blockType: string }
type MediaGroup = { source?: string | null; preset?: string | null; image?: unknown } | null | undefined
/** A built-in illustration choice becomes an upload of the same drawing. */
const asUpload = (m: MediaGroup) => (m && m.source !== 'upload' ? { ...m, source: 'upload', image: img.drawing[m.preset ?? 'phone'] ?? img.drawing.phone } : m)
const convertMedia = (b: Block): Block => {
  const out: Block = { ...b }
  if ('media' in b) out.media = asUpload(b.media as MediaGroup)
  if (b.blockType === 'tileGrid' && Array.isArray(b.items)) out.items = (b.items as Record<string, unknown>[]).map((it) => ({ ...it, media: asUpload(it.media as MediaGroup) }))
  return out
}
const pages = await payload.find({ collection: 'pages', limit: 200, depth: 0, draft: true })
for (const page of pages.docs) {
  const layout = (page.layout ?? []) as unknown as Block[]
  const home = page.slug === 'home'
  let splits = 0
  let changed = false
  const next = layout.map((b) => {
    const media = b.media as { source?: string; preset?: string } | undefined
    // Inner pages: header backgrounds (field photo under pages with a picture, light texture otherwise).
    if (b.blockType === 'hero' && b.variant === 'page' && page.slug === 'solutions' && media?.source !== 'upload') {
      changed = true
      return { ...b, media: upload(img.solutionsCard), ...(b.background ? {} : { background: b.showMedia ? img.innerField : img.innerTexture }) }
    }
    if (b.blockType === 'hero' && b.variant === 'page' && !b.background) {
      changed = true
      return { ...b, background: b.showMedia ? img.innerField : img.innerTexture }
    }
    if (b.blockType === 'textReveal' && page.slug === 'about' && !b.image) {
      changed = true
      return { ...b, image: img.aboutStory }
    }
    if (b.blockType === 'hero' && b.variant !== 'page' && home) {
      changed = true
      return { ...b, background: img.hero, badgeAvatars: img.avatars }
    }
    if (b.blockType === 'tileGrid' && home) {
      // The four home tiles take the reference's four animated pictures, in order.
      const scenes = [
        { type: 'orbit', layers: img.orbit, label: '+20' },
        { type: 'slide', layers: img.slide },
        { type: 'phone', layers: img.phone, screen: { title: 'Team activity', date: 'October 2021', period: 'Month', rows: [{ name: 'Loop', detail: '3 members', value: 85 }, { name: 'Rectang', detail: '6 members', value: 30 }, { name: 'Pixa', detail: '4 members', value: 70 }] } },
        { type: 'qr', layers: img.qr },
      ]
      changed = true
      return { ...b, items: (b.items as Record<string, unknown>[]).map((it, i) => (scenes[i] ? { ...it, scene: scenes[i] } : it)) }
    }
    if (b.blockType === 'stats') {
      changed = true
      return { ...b, iconImage: img.statsIcon, ...(b.showMedia && media?.source !== 'upload' ? { media: upload(img.stats) } : {}) }
    }
    if (b.blockType === 'split') {
      const out: Record<string, unknown> = { ...b, bulletIcon: img.tick }
      if (home) {
        const bgId = [img.splitA, img.splitB][splits++]
        if (bgId && !b.background) out.background = bgId
      }
      // The dashboard picture's four tiles become editable cards (same labels and values as before).
      if (media?.source !== 'upload' && media?.preset === 'dashboard' && !(b.cards as unknown[] | undefined)?.length) {
        out.cards = [
          { label: 'Upcoming', value: '5', icon: img.dash.upcoming, iconBackground: '#f4ebff' },
          { label: 'Completed', value: '1', icon: img.dash.completed, iconBackground: '#dcfae6' },
          { label: 'Cancelled', value: '1', icon: img.dash.cancelled, iconBackground: '#fee4e2' },
          { label: 'Total revenue', value: '$50', icon: img.dash.revenue, iconBackground: '#d1e0ff' },
        ]
      }
      if (media?.source !== 'upload' && media?.preset === 'checkout') out.media = upload(img.checkout)
      if (page.slug === 'about' && media?.source !== 'upload' && media?.preset === 'orbit') out.media = upload(img.aboutMission)
      if (page.slug === 'solutions' && !b.background) out.background = img.solutionsPartner
      // Product and brand pages: photo panels like the home page instead of plain colour gradients.
      const brandPages = ['clover', 'pax', 'nrs', 'dejavoo', 'valor']
      const panelPhoto: Record<string, number | string> = { 'accounting-tools': img.panelAccounting, 'in-store-atms': img.solutionsPartner, 'pos-point-of-sale': img.splitA }
      for (const s of brandPages) panelPhoto[s] = img.blog[2]
      if (panelPhoto[page.slug] && !b.background) out.background = panelPhoto[page.slug]
      // Brand pages: the panel shows the dashboard cards rather than repeating the hero terminal.
      if (brandPages.includes(page.slug) && media?.preset === 'terminal' && !(b.cards as unknown[] | undefined)?.length) {
        out.cards = [
          { label: 'Upcoming', value: '5', icon: img.dash.upcoming, iconBackground: '#f4ebff' },
          { label: 'Completed', value: '1', icon: img.dash.completed, iconBackground: '#dcfae6' },
          { label: 'Cancelled', value: '1', icon: img.dash.cancelled, iconBackground: '#fee4e2' },
          { label: 'Total revenue', value: '$50', icon: img.dash.revenue, iconBackground: '#d1e0ff' },
        ]
      }
      changed = true
      return out
    }
    if (b.blockType === 'iconCards' && home) {
      const icons = b.style === 'compact' ? img.steps : img.cardIcons
      changed = true
      return { ...b, items: (b.items as Record<string, unknown>[]).map((it, i) => (icons[i] && !it.iconImage ? { ...it, iconImage: icons[i] } : it)) }
    }
    if (b.blockType === 'worldMap' && home && !b.mapImage) {
      // Marker positions are % of the picture; the first marker moves to the reference's highlighted spot.
      const markers = (b.markers as Record<string, unknown>[] | undefined) ?? []
      changed = true
      return { ...b, mapImage: img.map, markers: markers.map((m, i) => (i === 0 ? { ...m, x: 29.4, y: 26.3 } : m)) }
    }
    if (b.blockType === 'cta' && b.tone !== 'light' && !b.background) {
      changed = true
      return { ...b, background: img.ctaBg }
    }
    return b
  })
  // Every remaining built-in illustration becomes the matching uploaded drawing.
  const converted = next.map((b) => convertMedia(b as Block))
  if (!changed && JSON.stringify(converted) === JSON.stringify(next)) continue
  await payload.update({ collection: 'pages', id: page.id, data: { layout: converted, _status: page._status ?? 'published' } as never, draft: page._status === 'draft' })
  console.log('updated page', page.slug)
}

const posts = await payload.find({ collection: 'posts', limit: 4, depth: 0, sort: '-publishedAt' })
for (const [i, post] of posts.docs.entries()) {
  if (post.heroImage) continue
  await payload.update({ collection: 'posts', id: post.id, data: { heroImage: img.blog[i % img.blog.length] } as never })
  console.log('updated post', post.slug)
}

// Devices without a photo get the drawing for their type.
const devices = await payload.find({ collection: 'devices', limit: 200, depth: 1, draft: true })
for (const d of devices.docs) {
  if (d.image) continue
  const pick = img.drawing[(d.kind && typeof d.kind === 'object' && d.kind.drawing) || 'terminal']
  await payload.update({ collection: 'devices', id: d.id, data: { image: pick, _status: d._status ?? 'published' } as never, draft: d._status === 'draft' })
}
// Header menu picture card (Header → Menu picture card → Image), as in the reference menu.
const header = await payload.findGlobal({ slug: 'header', depth: 0 })
if (!header.promo?.image) {
  const promoImage = await media('menu-promo.webp', 'Smiling man in a green hoodie using his phone')
  await payload.updateGlobal({ slug: 'header', data: { promo: { ...(header.promo ?? {}), image: promoImage } } as never })
  console.log('header menu picture set')
}
console.log('Reference assets applied')
process.exit(0)
