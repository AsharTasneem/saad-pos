import type { Payload } from 'payload'

/**
 * Makes every link that points at one of the site's own pages an "Internal page" link (type: page + the page itself)
 * instead of an "External URL" holding a path like /contact. Safe to run more than once.
 */
type Obj = Record<string, unknown>
const isObj = (v: unknown): v is Obj => Boolean(v) && typeof v === 'object' && !Array.isArray(v)
const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null)

export async function convertInternalLinks(payload: Payload, log: (s: string) => void = console.log) {
  const all = await payload.find({ collection: 'pages', limit: 500, depth: 0, draft: true })
  const bySlug = new Map(all.docs.map((p) => [p.slug, p.id]))
  let changes = 0

  const pageIdFor = (url: string) => {
    const path = url.split(/[?#]/)[0]
    if (!path.startsWith('/') || path.startsWith('//')) return null
    const slug = path === '/' ? 'home' : path.replace(/^\//, '').replace(/\/$/, '')
    return bySlug.get(slug) ?? null
  }

  const fix = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(fix)
    if (!isObj(v)) return v
    const o: Obj = { ...v }
    for (const k of Object.keys(o)) o[k] = fix(o[k])
    // A link group: "External URL" that is really one of our pages becomes "Internal page".
    if ((o.type === 'custom' || o.type === 'page') && ('url' in o || 'page' in o)) {
      const url = str(o.url)
      if (o.type === 'custom' && url) {
        const id = pageIdFor(url)
        if (id !== null) { o.type = 'page'; o.page = id; o.url = null; changes++ }
      }
    }
    return o
  }

  for (const p of all.docs) {
    const before = changes
    const layout = fix(p.layout)
    if (changes === before) continue
    await payload.update({ collection: 'pages', id: p.id, data: { layout, _status: p._status ?? 'published' } as never, draft: p._status === 'draft' })
    log('internal links: page ' + p.slug)
  }
  for (const slug of ['header', 'footer'] as const) {
    const g = (await payload.findGlobal({ slug, depth: 0 })) as unknown as Obj
    const before = changes
    const data = fix(g) as Obj
    if (changes === before) continue
    delete data.id; delete data.createdAt; delete data.updatedAt; delete data.globalType
    await payload.updateGlobal({ slug, data: data as never })
    log('internal links: ' + slug)
  }
  return changes
}
