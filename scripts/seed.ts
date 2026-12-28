import { getPayload } from 'payload'
import config from '../src/payload.config'
import { convertInternalLinks } from './lib/internal-links'

// Draft content written for review. It follows the structure of a payments and point-of-sale
// business site. Every value below can be edited in the admin panel.

const text = (t: string) => ({ type: 'text', text: t, version: 1, format: 0, detail: 0, mode: 'normal', style: '' })
const para = (t: string) => ({ type: 'paragraph', version: 1, format: '', indent: 0, direction: 'ltr', children: [text(t)] })
const head = (t: string) => ({ type: 'heading', tag: 'h2', version: 1, format: '', indent: 0, direction: 'ltr', children: [text(t)] })
const rich = (...blocks: object[]) => ({ root: { type: 'root', format: '', indent: 0, version: 1, direction: 'ltr', children: blocks } })

const payload = await getPayload({ config })
const pub = { _status: 'published' as const }
const L = (label: string, url: string, appearance: 'dark' | 'light' | 'accent' = 'dark') => ({ link: { type: 'custom' as const, url, label, appearance } })
const link = (label: string, url: string) => ({ link: { type: 'custom' as const, url, label } })
const to = (url: string, newTab = false) => ({ link: { type: 'custom' as const, url, newTab } })
const preset = (p: string) => ({ source: 'preset' as const, preset: p })

async function upsert(collection: string, slug: string, data: Record<string, unknown>) {
  const found = await payload.find({ collection: collection as 'pages', where: { slug: { equals: slug } }, limit: 1, draft: true })
  if (found.docs[0]) return payload.update({ collection: collection as 'pages', id: found.docs[0].id, data: data as never })
  return payload.create({ collection: collection as 'pages', data: { slug, ...data } as never })
}

// ---------- forms ----------
const base = { messages: { required: 'This field is required.', invalidEmail: 'Enter a valid email address.', invalidPhone: 'Enter a valid phone number.', failed: 'We could not send this. Please try again or call us.', tooMany: 'Too many attempts. Please try again later.' } }
async function form(title: string, data: Record<string, unknown>) {
  const found = await payload.find({ collection: 'forms', where: { title: { equals: title } }, limit: 1 })
  if (found.docs[0]) return payload.update({ collection: 'forms', id: found.docs[0].id, data: { ...base, ...data } as never })
  return payload.create({ collection: 'forms', data: { title, ...base, ...data } as never })
}
const demoForm = await form('Book a demo', {
  fields: [
    { name: 'name', label: 'Your name', type: 'text', width: 'half', required: true },
    { name: 'business', label: 'Business name', type: 'text', width: 'half' },
    { name: 'email', label: 'Email', type: 'email', width: 'half', required: true },
    { name: 'phone', label: 'Phone', type: 'tel', width: 'half', required: true },
    { name: 'type', label: 'What do you run?', type: 'select', width: 'full', placeholder: 'Choose one', options: [
      { label: 'Restaurant, cafe or bar', value: 'restaurant' }, { label: 'Retail shop', value: 'retail' }, { label: 'Convenience store or fuel station', value: 'convenience' },
      { label: 'Salon, clinic or other service', value: 'services' }, { label: 'Online store', value: 'online' }, { label: 'Something else', value: 'other' } ] },
    { name: 'interest', label: 'What are you interested in?', type: 'select', width: 'full', placeholder: 'Choose one', options: [
      { label: 'Point-of-sale system', value: 'pos' }, { label: 'Card terminals', value: 'terminals' }, { label: 'In-store ATM', value: 'atm' }, { label: 'Accounting tools', value: 'accounting' }, { label: 'Not sure yet', value: 'unsure' } ] },
    { name: 'message', label: 'Anything we should know?', type: 'textarea', width: 'full' },
    { name: 'consent', label: 'I agree to be contacted about this request. Do not send card numbers or bank details through this form.', type: 'checkbox', width: 'full', required: true },
  ],
  submitLabel: 'Book my free demo', successTitle: 'Demo request received.', successMessage: 'Thank you. A member of the team will contact you to arrange a time.',
})
const contactForm = await form('Contact', {
  fields: [
    { name: 'firstName', label: 'First name', type: 'text', width: 'half', required: true, placeholder: 'First name' },
    { name: 'lastName', label: 'Last name', type: 'text', width: 'half', placeholder: 'Last name' },
    { name: 'email', label: 'Email', type: 'email', width: 'half', required: true, placeholder: 'name@example.com' },
    { name: 'phone', label: 'Phone number', type: 'tel', width: 'half', placeholder: '(555) 000-0000' },
    { name: 'topic', label: 'Select a topic', type: 'select', width: 'full', placeholder: 'Choose one…', options: [
      { label: 'Point-of-sale systems', value: 'pos' }, { label: 'Card terminals', value: 'terminals' }, { label: 'In-store ATMs', value: 'atm' }, { label: 'Accounting tools', value: 'accounting' }, { label: 'Something else', value: 'other' } ] },
    { name: 'reason', label: 'How can we help?', type: 'radio', width: 'full', options: [
      { label: 'General inquiry', value: 'general' }, { label: 'Technical support', value: 'support' }, { label: 'Sales question', value: 'sales' }, { label: 'Feedback request', value: 'feedback' }, { label: 'Partnership inquiry', value: 'partnership' }, { label: 'Other', value: 'other' } ] },
    { name: 'message', label: 'Message', type: 'textarea', width: 'full', required: true, placeholder: 'Enter your message…' },
    { name: 'consent', label: 'I agree to be contacted about this message.', type: 'checkbox', width: 'full', required: true },
  ],
  submitLabel: 'Submit', successTitle: 'Message sent.', successMessage: 'Thank you. We will reply as soon as we can.',
})
const newsletterForm = await form('Newsletter', {
  fields: [{ name: 'email', label: 'Email address', type: 'email', width: 'full', required: true, placeholder: 'Enter your email' }],
  submitLabel: 'Subscribe', successTitle: 'You are on the list.', successMessage: 'Thanks for subscribing.',
})

// ---------- hardware ----------
const brandData = [
  { slug: 'clover', name: 'Clover', order: 1, summary: 'Touchscreen point-of-sale systems and handhelds, from a pocket reader to a full counter station.' },
  { slug: 'pax', name: 'PAX', order: 2, summary: 'Android payment terminals, including handheld models with a built-in printer.' },
  { slug: 'dejavoo', name: 'Dejavoo', order: 3, summary: 'Countertop and wireless payment terminals.' },
  { slug: 'valor', name: 'Valor', order: 4, summary: 'Payment terminals for counters and for taking payment away from the counter.' },
  { slug: 'nrs', name: 'NRS', order: 5, summary: 'Point-of-sale systems built for retail and fuel stations.' },
  { slug: 'peripherals', name: 'Peripherals', order: 9, summary: 'Scanners, printers, cash drawers and displays that complete a counter.' },
]
const brands: Record<string, number | string> = {}
for (const b of brandData) brands[b.slug] = (await upsert('hardware-brands', b.slug, b)).id
// [short id used below, name, drawing shown until a device has a picture]
const typeData: [string, string, 'terminal' | 'phone' | 'devices'][] = [
  ['countertop', 'Countertop terminal', 'terminal'],
  ['wireless', 'Wireless / handheld', 'phone'],
  ['station', 'Full POS station', 'terminal'],
  ['kiosk', 'Self-order kiosk', 'terminal'],
  ['kitchen', 'Kitchen display', 'terminal'],
  ['reader', 'Mobile card reader', 'devices'],
  ['retail', 'Retail / fuel system', 'terminal'],
  ['peripheral', 'Peripheral', 'devices'],
]
const types: Record<string, number> = {}
for (const [key, name, drawing] of typeData) {
  const found = await payload.find({ collection: 'device-types', where: { name: { equals: name } }, limit: 1 })
  types[key] = (found.docs[0] ?? (await payload.create({ collection: 'device-types', data: { name, drawing } }))).id
}
type D = [string, string, string, string]
const deviceData: D[] = [
  ['clover', 'Clover Flex', 'wireless', 'A handheld that takes payment at the counter, at the table or at the door.'],
  ['clover', 'Clover Mini', 'countertop', 'A compact countertop point-of-sale for a small counter.'],
  ['clover', 'Clover Station', 'station', 'A full counter station with a staff screen and a customer screen.'],
  ['clover', 'Clover Go', 'reader', 'A small card reader that works with a phone or tablet.'],
  ['clover', 'Clover Kitchen Display', 'kitchen', 'A kitchen screen that shows orders as they are placed.'],
  ['clover', 'Clover Kiosk', 'kiosk', 'A self-order screen for customers to place their own orders.'],
  ['pax', 'PAX A920 Pro', 'wireless', 'An Android handheld terminal with a built-in printer.'],
  ['pax', 'PAX A77', 'wireless', 'A smaller Android handheld terminal for payment on the move.'],
  ['dejavoo', 'Dejavoo Z8', 'wireless', 'A wireless payment terminal.'],
  ['dejavoo', 'Dejavoo Z11', 'countertop', 'A countertop payment terminal.'],
  ['valor', 'Valor VL100 Pro', 'countertop', 'A countertop payment terminal.'],
  ['valor', 'Valor VP100 Pro', 'wireless', 'A portable payment terminal.'],
  ['nrs', 'NRS Cheetah POS', 'retail', 'A retail point-of-sale system for the shop counter.'],
  ['nrs', 'NRS PETRO', 'retail', 'A point-of-sale system for fuel stations and their stores.'],
  ['peripherals', 'Barcode scanner', 'peripheral', 'Reads product barcodes at the counter.'],
  ['peripherals', 'Receipt printer', 'peripheral', 'Prints receipts at the counter.'],
  ['peripherals', 'Label printer', 'peripheral', 'Prints shelf and product labels.'],
  ['peripherals', 'Kitchen printer', 'peripheral', 'Prints order tickets in the kitchen.'],
  ['peripherals', 'Cash drawer', 'peripheral', 'Holds cash and opens when a sale is rung up.'],
]
let order = 1
for (const [brand, name, kind, summary] of deviceData) {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
  await upsert('devices', slug, { name, brand: brands[brand], kind: types[kind], summary, order: order++, specsVerified: false, ...pub })
}

// ---------- articles ----------
const cat = await upsert('post-categories', 'buying-guides', { name: 'Buying guides' })
const cat2 = await upsert('post-categories', 'statements', { name: 'Reading statements' })
const posts = [
  { slug: 'what-to-gather-before-asking-for-a-payments-quote', title: 'What to gather before you ask for a payments quote', excerpt: 'Five facts that let a provider give you a real number instead of a range.', category: cat.id, publishedAt: '2026-11-03T09:00:00.000Z', readTime: 4, authorName: 'Counterline team', authorRole: 'Editorial',
    content: rich(para('A quote is only as good as the information behind it. If you can answer the questions below before you call anyone, the quote you get back will be specific and easy to compare.'), head('How much you take in cards each month'), para('A rough figure is fine. Look at last month’s deposit totals or your current processing statement. If you are not open yet, say so and give your best estimate.'), head('Your average sale'), para('Fees often have a per-transaction part, so a shop with many small sales and a shop with a few large ones should not be quoted the same way.'), head('How customers pay'), para('Most payments in a shop are made with the card present. Online and phone orders are priced differently. Say what share is which.'), head('Where you take payment'), para('At the counter, at tables, in a van, on a website? That decides what hardware makes sense.'), head('What you use today'), para('Bring the name of your current processor and the terminal model. Ask whether you own the terminal or lease it, because that affects whether you can keep it.')) },
  { slug: 'countertop-wireless-or-full-station', title: 'Countertop, wireless or full station: choose by how you serve', excerpt: 'Start from where the customer stands when they pay, not from the spec sheet.', category: cat.id, publishedAt: '2026-11-17T09:00:00.000Z', readTime: 3, authorName: 'Counterline team', authorRole: 'Editorial',
    content: rich(para('Hardware lists are long. The choice is simpler when you begin with one question: where does the customer pay?'), head('At a fixed counter'), para('A countertop terminal or a small point-of-sale is enough when every sale happens at the same spot. Add a scanner and a printer if you sell items with barcodes.'), head('At the table or at the door'), para('A wireless handheld brings payment to the customer. It is useful for restaurants, salons and deliveries, where walking to a counter slows everyone down.'), head('When the counter does more'), para('If staff also manage stock, run reports and handle a kitchen, a full station with a staff screen and a customer screen can replace several separate tools.')) },
  { slug: 'what-to-check-on-a-processing-statement', title: 'What to check on a card processing statement', excerpt: 'A short list of lines worth reading, and questions to ask about each.', category: cat2.id, publishedAt: '2026-12-01T09:00:00.000Z', readTime: 4, authorName: 'Counterline team', authorRole: 'Editorial',
    content: rich(para('A processing statement can run to several pages. A few lines tell you most of what you need to know.'), head('The total fees and the volume'), para('Divide total fees by total card volume. This gives your effective rate, which is the easiest number to compare between providers.'), head('Monthly and fixed charges'), para('Look for fixed monthly fees, statement fees and minimums. They are small individually and add up over a year.'), head('Per-transaction fees'), para('Check the fee added to every sale. For shops with many small sales this can matter more than the percentage.'), head('Anything you do not recognise'), para('Ask what it is, who set it and whether it can be removed. A clear answer is a good sign.')) },
  { slug: 'why-fast-checkout-matters-in-retail', title: 'Why a fast checkout matters in retail', excerpt: 'Shoppers notice waiting more than almost anything else at the till.', category: cat.id, publishedAt: '2026-12-10T09:00:00.000Z', readTime: 3, authorName: 'Counterline team', authorRole: 'Editorial',
    content: rich(para('Few things shape how a shop feels as much as the last minute of a visit. A short, smooth checkout leaves people with a good memory. A long queue does the opposite.'), head('What slows a checkout down'), para('Old terminals, manual price entry, slow card reads and receipts that jam all add seconds. Each one is small. Together they make a queue.'), head('Small changes that help'), para('A barcode scanner removes typing. A terminal that reads taps and chips quickly shortens each sale. A second payment point, even a wireless one, helps when the counter is busy.'), head('Measure it'), para('Time a few sales on a normal day. Knowing the real number makes it easier to see what to fix first.')) },
]
for (const p of posts) await upsert('posts', p.slug, { ...p, ...pub })

// ---------- testimonials ----------
// Not seeded: add real customer quotes in the admin (Testimonials), then pick them in a page's Testimonials section.
// The seed never deletes or creates testimonials, so real ones survive a re-seed.

// ---------- reusable blocks ----------
const demoCta = (heading: string, text: string) => ({ blockType: 'cta', heading, text, tone: 'dark', buttons: [L('Book Free Demo', '/book-a-demo', 'accent')] })
const pageHead = (heading: string, text: string, opts: { buttons?: object[]; media?: string } = {}) => ({ blockType: 'hero', variant: 'page', heading, text, buttons: opts.buttons ?? [L('Book Free Demo', '/book-a-demo')], media: preset(opts.media ?? 'phone'), showMedia: Boolean(opts.media) })
const blog = (heading: string, text: string, limit = 4) => ({ blockType: 'blogList', heading, text, limit, style: 'simple', readLabel: 'Read article' })
const faqs = {
  general: [
    { question: 'Will my personal details be shared with anyone else?', answer: 'Only with trusted partners we need to process payments or to meet legal duties. We never sell personal data, and everything is handled as described in our privacy policy.' },
    { question: 'Do I need an account to use your services?', answer: 'Yes. An account keeps your setup, history and support requests in one place, and helps us keep your business secure.' },
    { question: 'Why do you verify my identity when I sign up?', answer: 'Verification helps prevent fraud and meets the rules that apply to payment services. It protects you, your customers and us.' },
    { question: 'Can I speak to a real person?', answer: 'Yes. You can call, send a message or book a demo, and the team will guide you through setup and answer questions.' },
    { question: 'Which payment devices can I choose from?', answer: 'We work with Clover, PAX, NRS, Dejavoo and Valor, and supply the printers, scanners and drawers that go with them.' },
  ],
  atm: [
    { question: 'Will an ATM earn a fixed amount?', answer: 'No. Earnings depend on how many withdrawals happen at your machine and on the terms you agree. Ask for the terms in writing.' },
    { question: 'Who supplies the cash?', answer: 'That depends on the program you choose. Ask us who loads cash and how often before you decide.' },
  ],
}
const faqBlock = (items: object[], heading = 'Your questions, answered') => ({ blockType: 'faq', heading, text: 'Everything you need to know about our services, equipment and setup, in one place.', buttons: [L('Ask a question', '/contact')], items })
const brandsGrid = { blockType: 'logoGrid', heading: 'Brands we work with', text: 'Hardware from the names merchants trust.', style: 'tiles', items: ['Clover', 'PAX', 'NRS', 'Dejavoo', 'Valor'].map((name) => ({ name, ...to('/' + name.toLowerCase()) })) }

// ---------- pages ----------
const pages: { slug: string; title: string; description: string; layout: object[] }[] = [
  { slug: 'home', title: 'Home', description: 'Payment terminals, point-of-sale, in-store ATMs and accounting tools for merchants.', layout: [
    { blockType: 'hero', variant: 'home', badge: 'Trusted by 500+ merchants', badgeInitials: 'M,R,S', heading: 'Payments and point-of-sale, made simple', text: 'From a single counter to many locations, take payments, track stock and keep your books in one place.', buttons: [L('Book Free Demo', '/book-a-demo')], media: preset('phone') },
    { blockType: 'tileGrid', columns: '2', items: [
      { media: preset('orbit'), title: 'Seamless payment acceptance', text: 'Take cards, contactless and online payments through one provider.', ...to('/solutions') },
      { media: preset('goal'), title: 'Point-of-sale for any counter', text: 'Manage sales, inventory and payments from one system.', ...to('/pos-point-of-sale') },
      { media: preset('ledger'), title: 'Accounting tools', text: 'Automate bookkeeping, follow cash flow and simplify reconciliation.', ...to('/accounting-tools') },
      { media: preset('atm'), title: 'In-store ATMs', text: 'Give customers cash access while the store earns from every surcharge.', ...to('/in-store-atms') },
    ] },
    { blockType: 'stats', icon: 'zap', heading: 'Secure, fast payments.', text: 'Reliable processing and hardware that merchants of every size use every day, so you can focus on what matters most: growing your business.', tone: 'gray', showMedia: true, media: preset('phone'), items: [
      { value: 72, suffix: 'K', label: 'Active users' }, { value: 45, suffix: 'K+', label: 'Daily transactions' }, { value: 99, suffix: '%', label: 'Security guaranteed' }, { value: 500, suffix: '+', label: 'Integrated merchants' } ] },
    { blockType: 'split', heading: 'Everything in one place', text: 'Stop juggling separate tools for payments, stock and bookkeeping. One platform keeps every sale accurate from the till to the ledger.', bullets: [{ text: 'Manage payments, sales and inventory together' }, { text: 'Accept cards with fast, encrypted processing' }, { text: 'Get help with setup and technical questions' }], buttons: [L('Get Started Now', '/book-a-demo', 'light')], media: preset('dashboard'), mediaPosition: 'right', panelColor: 'sky' },
    { blockType: 'split', heading: 'Built for your industry', text: 'Choose a desktop terminal for a fixed checkout or a wireless one for the table, the door or the delivery.', bullets: [{ text: 'Desktop terminals for fast countertop payments' }, { text: 'Wireless terminals for payments wherever you are' }, { text: 'Printers, scanners and drawers that fit your setup' }], buttons: [L('Get Started Now', '/pos-point-of-sale', 'light')], media: preset('checkout'), mediaPosition: 'right', panelColor: 'lime' },
    { blockType: 'iconCards', heading: 'Your all-in-one business partner', text: 'Technology and people designed to simplify daily operations and support long-term growth.', columns: '3', style: 'large', items: [
      { icon: 'layers', title: 'Everything in one place', text: 'Payments, sales, inventory and accounting, together.' }, { icon: 'shield', title: 'Secure payments', text: 'Fast, encrypted and reliable transactions.' }, { icon: 'trending', title: 'Scalable technology', text: 'Flexible tools that grow with businesses of every size.' },
      { icon: 'headset', title: 'Dedicated support', text: 'Real help with setup and technical problems.' }, { icon: 'store', title: 'Industry solutions', text: 'Setups for retail, restaurants, convenience stores and services.' }, { icon: 'calculator', title: 'Accounting help', text: 'Clean records that match what you sold.' } ] },
    { blockType: 'worldMap', heading: 'Payments wherever your customers are', text: 'Take cards, tap-to-pay and mobile wallets through one provider, however you sell.', layout: 'center', markers: [
      { label: 'At the counter', value: 'Desktop terminals for a fixed checkout', x: 29.4, y: 26.3 },
      { label: 'At the table', value: 'Guests keep their card in hand', x: 35, y: 64 },
      { label: 'On the move', value: 'Wireless terminals and card readers', x: 72, y: 20 },
      { label: 'Online', value: 'Secure checkout on your website', x: 57, y: 50 },
    ] },
    { blockType: 'iconCards', heading: 'Live in four steps', columns: '4', style: 'compact', items: [
      { icon: 'phone', title: 'Talk to us', text: 'Tell us how you take payment today.' }, { icon: 'settings', title: 'Choose your setup', text: 'We recommend terminals, software and extras.' }, { icon: 'plug', title: 'We install it', text: 'Equipment delivered, set up and tested.' }, { icon: 'rocket', title: 'Start selling', text: 'Take your first payment, with support one call away.' } ] },
    { blockType: 'testimonials', heading: 'What customers say', text: 'Trusted feedback from merchants who simplified their business with us.' },
    blog('Stay updated with our latest news', 'Guides on payments, point-of-sale and running a counter.', 4),
    demoCta('Ready to simplify how you get paid?', 'From a first shop to many locations, book a free demo and see the right setup.'),
  ] },
  { slug: 'solutions', title: 'Solutions', description: 'Accounting tools, point-of-sale systems and in-store ATMs in one place.', layout: [
    pageHead('One platform, endless possibilities', 'Everything you need to run efficiently, serve customers well and grow.', { media: 'dashboard' }),
    { blockType: 'tileGrid', heading: 'Everything you need to run your business', text: 'Payments, point-of-sale, cash access and bookkeeping for retailers, restaurants, clinics and growing businesses.', columns: '3', items: [
      { media: preset('ledger'), title: 'Accounting tools', text: 'Bookkeeping, cash flow insight and reconciliation.', ...to('/accounting-tools') },
      { media: preset('terminal'), title: 'Point-of-sale', text: 'Terminals and systems for sales, stock and payments.', ...to('/pos-point-of-sale') },
      { media: preset('atm'), title: 'In-store ATMs', text: 'Cash access for customers and income for the store.', ...to('/in-store-atms') },
    ] },
    { blockType: 'stats', icon: 'shield', heading: 'Why businesses choose us', text: 'Reliability, security, flexibility and expert support, everything needed to manage transactions with confidence.', tone: 'gray', showMedia: true, media: preset('phone'), items: [{ value: 72, suffix: 'K', label: 'Active users' }, { value: 45, suffix: 'K+', label: 'Daily transactions' }, { value: 99, suffix: '%', label: 'Security guaranteed' }, { value: 500, suffix: '+', label: 'Integrated merchants' }] },
    { blockType: 'split', heading: 'A partner that grows with you', text: 'Whether you are opening your first location, adding more or replacing an old system, we set up technology that keeps daily work simple and every sales channel connected.', bullets: [{ text: 'Secure payment processing on every transaction' }, { text: 'Flexible integrations with the tools you already use' }, { text: 'Ongoing expert support after setup' }], buttons: [L('Get started', '/book-a-demo', 'light')], media: preset('dashboard'), mediaPosition: 'right', panelColor: 'sky' },
    { blockType: 'iconCards', heading: 'Built for every stage', text: 'Launching, adding locations or replacing an old system, there is a setup that fits.', columns: '4', style: 'compact', items: [
      { icon: 'rocket', title: 'Launching', text: 'Start with the essentials and add more later.' }, { icon: 'building', title: 'Expanding', text: 'Add terminals and locations under one account.' }, { icon: 'settings', title: 'Modernizing', text: 'Replace old equipment without losing records.' }, { icon: 'headset', title: 'Supported', text: 'A designated expert keeps you running.' } ] },
    faqBlock(faqs.general),
    { blockType: 'blogList', heading: 'Stay ahead in digital payments', limit: 4, style: 'simple' },
    demoCta('Find the right setup', 'Tell us about your business and we will recommend where to start.'),
  ] },
  { slug: 'accounting-tools', title: 'Accounting Tools', description: 'Automated bookkeeping, cash flow insight and bank reconciliation for small businesses.', layout: [
    pageHead('The best accounting tools to manage your operations', 'Streamline daily operations, see your finances clearly and decide with confidence.', { media: 'ledger' }),
    { blockType: 'split', heading: 'Accounting experts for small businesses', text: 'Our team helps you improve cash flow, keep accurate records, cut avoidable costs and understand what the numbers mean.', bullets: [{ text: 'Personal support from people who know small business' }, { text: 'Records that match your sales and deposits' }, { text: 'Clear summaries you can act on' }], buttons: [L('Talk to an expert', '/contact', 'light')], media: preset('ledger'), mediaPosition: 'right', panelColor: 'lilac' },
    { blockType: 'iconCards', heading: 'Spend smarter as you grow', text: 'Tools that keep your books current without the late nights.', columns: '2', style: 'large', items: [
      { icon: 'book-open', title: 'Automated bookkeeping', text: 'Transactions are categorised and tracked in organised ledgers.' }, { icon: 'chart', title: 'Cash flow and insight', text: 'Income, expenses and cash flow in clear dashboards and reports.' },
      { icon: 'landmark', title: 'Bank reconciliation', text: 'Bank transactions matched to your records to remove discrepancies.' }, { icon: 'plug', title: 'Software integration', text: 'Connect with leading accounting platforms and business tools.' } ] },
    faqBlock([{ question: 'Do you replace my accountant?', answer: 'No. We prepare clean records. Tax advice and filing stay with your accountant or tax professional.' }, ...faqs.general.slice(3, 4)]),
    demoCta('See your numbers clearly', 'Book a free demo of the accounting tools.'),
  ] },
  { slug: 'pos-point-of-sale', title: 'POS (Point-of-Sale)', description: 'Point-of-sale systems that unify sales, inventory and payments.', layout: [
    pageHead('The smartest point-of-sale for businesses of all types', 'Keep stock current across every channel, with low-stock alerts, automatic tracking and fewer manual errors.', { media: 'terminal' }),
    { blockType: 'tileGrid', columns: '2', items: [
      { media: preset('terminal'), title: 'Desktop terminal', text: 'Countertop terminals for fast, reliable payments at a fixed checkout.' },
      { media: preset('phone'), title: 'Wireless terminal', text: 'Take card and contactless payments anywhere in the business.' },
      { media: preset('checkout'), title: 'eCommerce', text: 'Secure online checkout across your website and storefront.' },
      { media: preset('qr'), title: 'Pay at the table', text: 'Let guests pay at the table without handing over their card.' },
    ] },
    { blockType: 'split', heading: 'Running a business is easier with one system', text: 'Outdated tools, manual steps and disconnected channels waste time. A single point-of-sale brings sales, stock, payments and customer data together.', bullets: [{ text: 'Real-time stock across every channel' }, { text: 'Reports that show what sells' }, { text: 'Help with setup and technical issues' }], buttons: [L('Talk to an expert', '/contact', 'light')], media: preset('dashboard'), mediaPosition: 'right', panelColor: 'sky' },
    { blockType: 'devices', heading: 'Equipment we supply', text: 'Terminals and systems from leading brands.', limit: 9, ctaLabel: 'Ask about this device', ctaLink: { type: 'custom', url: '/book-a-demo' } },
    brandsGrid,
    demoCta('Get the right POS for your counter', 'Book a free demo and we will set out your options.'),
  ] },
  { slug: 'peripheral-devices', title: 'Peripheral Devices', description: 'Scanners, printers, cash drawers and displays that complete your point-of-sale.', layout: [
    pageHead('Peripherals that keep your business running smoothly', 'Add reliable hardware that improves speed, accuracy and service.', { media: 'devices' }),
    { blockType: 'iconCards', heading: 'Complete your point-of-sale', text: 'Hardware that works with your POS from day one.', columns: '3', style: 'large', items: [
      { icon: 'scan', title: 'Barcode scanners', text: 'Fast, accurate product lookup at the counter.' }, { icon: 'printer', title: 'Receipt and label printers', text: 'Clear receipts, shelf labels and product tags.' }, { icon: 'receipt', title: 'Kitchen printers', text: 'Order tickets printed where the food is made.' },
      { icon: 'banknote', title: 'Cash drawers', text: 'Secure storage that opens when a sale is rung up.' }, { icon: 'smartphone', title: 'Customer displays', text: 'Show customers their order and total.' }, { icon: 'card', title: 'Payment accessories', text: 'The extras that make card payment easier.' } ] },
    { blockType: 'devices', heading: 'Peripherals we supply', text: 'Ask us which models fit your setup.', brand: brands.peripherals, limit: 12, ctaLabel: 'Ask about this', ctaLink: { type: 'custom', url: '/book-a-demo' } },
    demoCta('Need help choosing?', 'Tell us about your counter and we will list what fits.'),
  ] },
  ...[
    ['clover', 'Clover', 'Innovative Clover POS solutions for growing businesses', 'Explore Clover’s range of smart point-of-sale systems and payment terminals.', 'Smarter business management starts with Clover', 'Outdated systems and disconnected sales channels cost time. Clover brings sales, stock, payments and customer data into one system.'],
    ['pax', 'PAX', 'PAX payment terminals for every business', 'Secure, high-performance PAX terminals with dependable connectivity.', 'Secure payments powered by PAX', 'Legacy terminals often lack the speed and features modern payments need. PAX brings your business into an integrated POS ecosystem.'],
    ['nrs', 'NRS', 'NRS point-of-sale, designed for retail success', 'NRS systems bring retail operations under one roof.', 'Retail management is easier with NRS', 'Stores struggle with inaccurate stock and disconnected sales data. NRS unifies retail operations in one platform.'],
    ['dejavoo', 'Dejavoo', 'Reliable Dejavoo payment solutions', 'Accept payments with dependable countertop, wireless and Android terminals.', 'Every business runs better with Dejavoo', 'Replace old, scattered systems with terminals that are simple to use and easy to support.'],
    ['valor', 'Valor', 'Smart Valor payment devices for modern commerce', 'Upgrade your payment experience with terminals built to perform.', 'Modern commerce runs better with Valor', 'Older terminals lack the flexibility and security today’s payments need. Valor combines modern payment technology with intuitive tools.'],
  ].map(([slug, name, h, t, sh, st]) => ({ slug, title: name, description: t, layout: [
    pageHead(h, t, { media: 'terminal' }),
    { blockType: 'split', heading: sh, text: st, bullets: [{ text: 'One supplier for hardware, setup and support' }, { text: 'Hardware chosen for your counter' }, { text: 'Help whenever you need it' }], buttons: [L('Talk to an expert', '/contact', 'light')], media: preset('terminal'), mediaPosition: 'right', panelColor: 'sky' },
    { blockType: 'devices', heading: name + ' devices', text: 'Models we can supply and set up.', brand: brands[slug], limit: 12, ctaLabel: 'Ask about this device', ctaLink: { type: 'custom', url: '/book-a-demo' } },
    demoCta('Ask about ' + name, 'Book a free demo and see which model fits.'),
  ] })),
  { slug: 'in-store-atms', title: 'In-Store ATMs', description: 'ATMs installed in your store, with monitoring and maintenance handled for you.', layout: [
    pageHead('Reliable in-store ATM solutions for modern businesses', 'We install and manage secure ATMs in your store so customers can reach cash, and you can earn from the convenience.', { media: 'atm' }),
    { blockType: 'split', heading: 'An ATM built into your store', text: 'Installation, cash loading, maintenance and monitoring are covered in the program, and a surcharge on each withdrawal can create steady extra income. Confirm exact terms in your agreement.', bullets: [{ text: 'Secure, EMV-compliant machines' }, { text: 'Clear reporting on every withdrawal' }, { text: 'Monitoring and quick repairs' }], buttons: [L('Talk to an expert', '/contact', 'light')], media: preset('atm'), mediaPosition: 'right', panelColor: 'warm' },
    { blockType: 'iconCards', heading: 'Flexible ATM solutions for every business', text: 'One store or many, there is a program that fits.', columns: '2', style: 'large', items: [
      { icon: 'package', title: 'Hassle-free placement', text: 'Delivery, setup and configuration are handled for you.' }, { icon: 'banknote', title: 'Seamless cash replenishment', text: 'Cash levels are monitored so the machine does not run empty.' },
      { icon: 'settings', title: 'Maintenance and support', text: 'Performance is monitored and problems are fixed quickly.' }, { icon: 'chart', title: 'Transparent surcharge earnings', text: 'Track every transaction and your share in a dashboard.' } ] },
    faqBlock(faqs.atm, 'ATM questions'),
    demoCta('Ask what an ATM could do for your store', 'Request a free demo and a written program outline.'),
  ] },
  { slug: 'about', title: 'About', description: 'Our mission, values and how we work.', layout: [
    pageHead('Modern payments for every business', 'We help businesses simplify payments, streamline operations and give customers a better experience.'),
    { blockType: 'textReveal', lead: 'What started as a simple idea, making payments easier for merchants,', text: 'has grown into a mission to modernize how businesses get paid. We saw owners struggling with outdated terminals, disconnected systems and slow support. So we set out to bring payments, point-of-sale, cash access and bookkeeping together, with people who answer the phone. Replace this paragraph with your own story.' },
    brandsGrid,
    { blockType: 'iconCards', heading: 'Values that shape us', text: 'They guide every decision we make and every product we offer.', columns: '4', style: 'compact', items: [
      { icon: 'users', title: 'Customer first', text: 'Solutions focused on our clients’ success.' }, { icon: 'sparkles', title: 'Innovation and growth', text: 'Technology that drives business growth.' }, { icon: 'shield', title: 'Security and reliability', text: 'Dependable, secure and trusted, every day.' }, { icon: 'badge-check', title: 'Integrity and partnership', text: 'Lasting relationships built on transparency.' } ] },
    { blockType: 'split', heading: 'Our mission', text: 'To be the trusted leader in payment and point-of-sale innovation, so every business has reliable, secure, modern payment technology that removes complexity from daily work.', bullets: [{ text: 'Simplify payments with secure, easy-to-use technology' }, { text: 'Help businesses grow with reliable, scalable tools' }, { text: 'Give customers a fast, seamless checkout' }], buttons: [], media: preset('orbit'), mediaPosition: 'right', panelColor: 'lilac' },
    { blockType: 'stats', icon: 'trending', heading: 'Trusted by fintech and merchants', text: 'Merchants and fintech partners rely on dependable, scalable payment and POS technology.', tone: 'gray', showMedia: true, media: preset('phone'), items: [{ value: 275, suffix: '+', label: 'Fintech and merchant partners' }, { value: 500, suffix: '+', label: 'Integrated merchants' }, { value: 72, suffix: 'K', label: 'Active users' }, { value: 99, suffix: '%', label: 'Security guaranteed' }] },
    { blockType: 'testimonials', heading: 'What customers say', text: 'Trusted feedback from merchants who simplified their business with us.' },
    faqBlock(faqs.general),
    demoCta('Build the future of payments together', 'Talk to us about what your business needs.'),
  ] },
  { slug: 'blog', title: 'Blog', description: 'Guides and news on payments and point-of-sale.', layout: [
    pageHead('Blog & News', 'Expert insight, practical guides and the latest in payments and point-of-sale.', { buttons: [] }),
    { blockType: 'blogList', heading: 'Latest posts', limit: 24, style: 'cards', showCategories: true, allLabel: 'All', readTimeLabel: 'min read' },
    demoCta('Ready to simplify how you get paid?', 'Book a free demo and see the right setup for your business.'),
  ] },
  { slug: 'contact', title: 'Contact', description: 'Call, message or book a free demo.', layout: [
    pageHead('Contact Us', 'Our team is here to guide you, whether you need a quick answer or long-term help.', { buttons: [] }),
    { blockType: 'contactInfo', items: [{ kind: 'email', label: 'Email' }, { kind: 'phone', label: 'Phone' }, { kind: 'address', label: 'Office' }] },
    { blockType: 'form', heading: 'Get in touch', text: 'We’d love to hear from you. Reach out today.', form: contactForm.id, layout: 'side' },
    faqBlock(faqs.general),
    demoCta('Ready to simplify how you get paid?', 'Book a free demo and see the right setup for your business.'),
  ] },
  { slug: 'book-a-demo', title: 'Book a free demo', description: 'Book a free demo of point-of-sale, payments, ATMs and accounting tools.', layout: [
    pageHead('Book your free demo', 'See the setup that fits your business. No obligation.', { buttons: [] }),
    { blockType: 'form', heading: 'Tell us about your business', text: 'We will contact you to arrange a time that suits you.', form: demoForm.id, layout: 'side' },
    { blockType: 'iconCards', heading: 'What to expect', columns: '3', style: 'compact', items: [
      { icon: 'phone', title: 'A short conversation', text: 'We learn how you take payment today.' }, { icon: 'layers', title: 'A walkthrough', text: 'We show the system on the devices you would use.' }, { icon: 'receipt', title: 'A written outline', text: 'You get the equipment and terms on paper.' } ] },
  ] },
  ...[
    ['privacy-policy', 'Privacy Policy', 'This is a placeholder for the privacy policy. It must be written or reviewed by a qualified person before launch.', 'What the website collects', 'Contact and business details that you type into forms. The website does not ask for card numbers or bank logins.'],
    ['terms-and-conditions', 'Terms and Conditions', 'This is a placeholder for the website terms. Replace it after legal review.', 'Use of this website', 'Describe the rules for using the site and your services here.'],
    ['cookie-policy', 'Cookie Policy', 'This website sets only the cookies it needs to work. If analytics or marketing cookies are added, this page must say so.', 'Cookies we use', 'List each cookie, its purpose and how long it lasts.'],
  ].map(([slug, title, intro, h, body]) => ({ slug, title, description: title, layout: [
    pageHead(title, 'Draft for legal review. Not yet in force.', { buttons: [] }),
    { blockType: 'richText', content: rich(para(intro), head(h), para(body)), align: 'left' },
  ] })),
]
for (const p of pages) await upsert('pages', p.slug, { title: p.title, meta: { description: p.description }, layout: p.layout, ...pub })

// ---------- globals ----------
await payload.updateGlobal({ slug: 'site-settings', data: { businessName: 'Counterline', tagline: 'Payments and point-of-sale for merchants', phone: '(555) 010-0100', email: 'hello@example.com', defaultDescription: 'Payment terminals, point-of-sale systems, in-store ATMs and accounting tools for merchants.', texts: { notFoundCode: '404', notFoundHeading: 'This page does not exist', notFoundText: 'It may have moved, or the address may be wrong.', notFoundButton: 'Back to the front page', allArticles: '← All articles', formReference: 'Reference:', skipToContent: 'Skip to content', exitPreview: 'Exit preview', homeLink: 'Home page', mainNav: 'Main', filterArticles: 'Filter articles', billingPeriod: 'Billing period', mapTitle: 'Map', spamTrap: 'Leave this empty', submenuToggle: 'Show pages for' } } })
await payload.updateGlobal({ slug: 'header', data: {
  logoText: 'Counterline', menuLabel: 'Menu', closeLabel: 'Close',
  navItems: [
    { ...link('Home', '/'), icon: 'store' },
    { ...link('Solutions', '/solutions'), icon: 'layers', children: [
      { ...link('Accounting Tools', '/accounting-tools') },
      { ...link('POS (Point-of-Sale)', '/pos-point-of-sale'), subItems: [link('Peripheral Devices', '/peripheral-devices'), link('Clover', '/clover'), link('PAX', '/pax'), link('NRS', '/nrs'), link('Dejavoo', '/dejavoo'), link('Valor', '/valor')] },
      { ...link('In-Store ATMs', '/in-store-atms') },
    ] },
    { ...link('About', '/about'), icon: 'building' }, { ...link('Blog', '/blog'), icon: 'book-open' }, { ...link('Contact', '/contact'), icon: 'headset' },
  ],
  promo: { enabled: true, heading: 'Flexible solutions for your business.', link: { type: 'custom', url: '/solutions' } },
  cta: { enabled: false, ...L('Book Free Demo', '/book-a-demo') },
} })
await payload.updateGlobal({ slug: 'footer', data: {
  columns: [
    { heading: 'Company', links: [link('About us', '/about'), link('Contact us', '/contact'), link('Terms and conditions', '/terms-and-conditions'), link('Privacy policy', '/privacy-policy')] },
    { heading: 'Main Page', links: [link('Solutions', '/solutions'), link('POS (Point-of-Sale)', '/pos-point-of-sale'), link('In-store ATMs', '/in-store-atms'), link('Blog', '/blog'), link('Contact us', '/contact')] },
  ],
  contact: { heading: 'Contacts', showPhone: true, showEmail: true, showAddress: false },
  newsletter: { enabled: true, heading: 'Subscribe', text: 'Join our newsletter to stay updated on features and news.', form: newsletterForm.id, note: 'By subscribing, you agree to our Privacy Policy and consent to receive updates.' },
  social: [{ platform: 'facebook', ...to('https://www.facebook.com', true), label: 'Facebook' }, { platform: 'instagram', ...to('https://www.instagram.com', true), label: 'Instagram' }, { platform: 'linkedin', ...to('https://www.linkedin.com', true), label: 'LinkedIn' }],
  legalLinks: [link('Cookie policy', '/cookie-policy'), link('Privacy policy', '/privacy-policy'), link('Terms and conditions', '/terms-and-conditions')],
  copyright: '© {year} Counterline. All rights reserved.',
  disclaimer: '',
} })

// Links written above as paths (/contact, /blog…) become "Internal page" links to the real pages.
await convertInternalLinks(payload)

console.log('Seed complete')
process.exit(0)
