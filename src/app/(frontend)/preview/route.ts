import { draftMode, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayloadClient } from '@/lib/data'

// Opens a page in draft mode for editors who are signed in to the admin panel.
export async function GET(req: Request) {
  const path = new URL(req.url).searchParams.get('path') || '/'
  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) return new Response('You are not allowed to preview this page.', { status: 403 })
  if (!path.startsWith('/') || path.startsWith('//')) return new Response('Bad path', { status: 400 })
  ;(await draftMode()).enable()
  redirect(path)
}
