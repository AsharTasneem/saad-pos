import { NextResponse, type NextRequest } from 'next/server'

/**
 * Next.js 16 "proxy" (the replacement for middleware.ts). It runs before every page request and:
 *  1. sends old addresses to new ones, using the Redirects collection in the CMS,
 *  2. removes trailing slashes,
 *  3. adds basic security headers.
 */

type Rule = { to: string; permanent: boolean }
let cache: { at: number; map: Map<string, Rule> } = { at: 0, map: new Map() }
const TTL = 60_000

async function loadRedirects(origin: string) {
  if (Date.now() - cache.at < TTL) return cache.map
  try {
    const res = await fetch(origin + '/api/redirects?limit=1000&depth=0&pagination=false', { cache: 'no-store', headers: { 'x-internal': '1' } })
    if (res.ok) {
      const json = (await res.json()) as { docs?: { from: string; to: string; permanent?: boolean }[] }
      const map = new Map<string, Rule>()
      for (const d of json.docs ?? []) map.set(d.from, { to: d.to, permanent: d.permanent !== false })
      cache = { at: Date.now(), map }
    } else cache.at = Date.now()
  } catch {
    cache.at = Date.now() // keep serving the pages if the lookup fails
  }
  return cache.map
}

const headers: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
}
if (process.env.NODE_ENV === 'production') headers['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains'

export async function proxy(req: NextRequest) {
  const { pathname, search, origin } = req.nextUrl

  if (pathname.length > 1 && pathname.endsWith('/')) {
    return NextResponse.redirect(new URL(pathname.replace(/\/+$/, '') + search, origin), 308)
  }

  const rule = (await loadRedirects(origin)).get(pathname)
  if (rule) {
    const target = /^https?:\/\//.test(rule.to) ? rule.to : new URL(rule.to, origin).toString()
    return NextResponse.redirect(target, rule.permanent ? 308 : 307)
  }

  const res = NextResponse.next()
  for (const [k, v] of Object.entries(headers)) res.headers.set(k, v)
  return res
}

export const config = {
  matcher: ['/((?!api|admin|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\..*).*)'],
}
