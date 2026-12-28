'use server'

import { headers } from 'next/headers'
import { getPayloadClient } from '@/lib/data'

export type FormResult = { ok: true; ref: string } | { ok: false; message: string; fieldErrors?: Record<string, string> }

// Slows casual abuse on a single server. On serverless hosting add Cloudflare Turnstile or a shared store.
const hits = new Map<string, number[]>()
const WINDOW_MS = 10 * 60 * 1000
const MAX_HITS = 6
function limited(key: string) {
  const now = Date.now()
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS)
  recent.push(now)
  hits.set(key, recent)
  return recent.length > MAX_HITS
}
const newRef = () => 'REF-' + Date.now().toString(36).slice(-4).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase()

export async function submitForm(input: { formId: number | string; values: Record<string, string | boolean>; trap?: string; startedAt?: number; path?: string; referrer?: string }): Promise<FormResult> {
  const payload = await getPayloadClient()
  const form = await payload.findByID({ collection: 'forms', id: input.formId, depth: 0 }).catch(() => null)
  if (!form) return { ok: false, message: 'This form is not available.' }
  const m = form.messages

  const fieldErrors: Record<string, string> = {}
  const answers: { label: string; value: string }[] = []
  let name = ''
  let email = ''
  let phone = ''
  for (const f of form.fields) {
    const raw = input.values[f.name]
    const v = typeof raw === 'string' ? raw.trim().slice(0, 4000) : raw === true ? 'Yes' : ''
    if (f.required && !v) { fieldErrors[f.name] = m.required; continue }
    if (!v) continue
    if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { fieldErrors[f.name] = m.invalidEmail; continue }
    if (f.type === 'tel' && !/^[\d\s()+.\-x]{7,}$/.test(v)) { fieldErrors[f.name] = m.invalidPhone; continue }
    // Dropdowns and choice buttons: only the options set in the CMS are accepted, and the lead shows their label.
    const choice = f.type === 'select' || f.type === 'radio' ? (f.options ?? []).find((o) => o.value === v) : undefined
    if ((f.type === 'select' || f.type === 'radio') && !choice) { fieldErrors[f.name] = m.required; continue }
    answers.push({ label: f.label, value: choice ? choice.label : v })
    // One name field, or separate first and last name fields.
    if (/^(name|first_?name|last_?name)$/i.test(f.name)) name = (name + ' ' + v).trim()
    if (f.type === 'email' && !email) email = v
    if (f.type === 'tel' && !phone) phone = v
  }
  if (Object.keys(fieldErrors).length) return { ok: false, message: m.required, fieldErrors }

  // Bots fill hidden fields and submit instantly. Pretend success so they learn nothing.
  if (input.trap || (typeof input.startedAt === 'number' && Date.now() - input.startedAt < 1500)) return { ok: true, ref: newRef() }

  const h = await headers()
  const ip = (h.get('x-forwarded-for') ?? 'local').split(',')[0].trim()
  if (limited(ip)) return { ok: false, message: m.tooMany }

  const ref = newRef()
  try {
    await payload.create({ collection: 'leads', data: { reference: ref, form: form.id, status: 'new', name, email, phone, answers, source: { path: input.path?.slice(0, 300), referrer: input.referrer?.slice(0, 300) } } })
  } catch (err) {
    payload.logger.error({ err }, 'Could not save form submission')
    return { ok: false, message: m.failed }
  }
  const to = form.notifyEmail || process.env.LEADS_NOTIFY_TO
  if (to) {
    try {
      await payload.sendEmail({ to, subject: 'New submission: ' + form.title + ' (' + ref + ')', text: answers.map((a) => a.label + ': ' + a.value).join('\n') + '\n\nOpen it in the admin panel under Leads.' })
    } catch (err) {
      payload.logger.error({ err }, 'Submission saved but notification email failed')
    }
  }
  return { ok: true, ref }
}
