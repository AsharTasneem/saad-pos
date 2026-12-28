'use client'

import { useEffect, useId, useRef, useState, useTransition } from 'react'
import { submitForm } from '@/app/actions/submit-form'
import type { Form } from '@/payload-types'
import { ButtonFace } from './ui/ButtonFace'

export function DynamicForm({ form, variant = 'card', referenceLabel = '', trapLabel = '' }: { form: Form; variant?: 'card' | 'inline'; referenceLabel?: string; trapLabel?: string }) {
  const uid = useId()
  const [values, setValues] = useState<Record<string, string | boolean>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [done, setDone] = useState<string | null>(null)
  const [pending, start] = useTransition()
  const startedAt = useRef(0)
  const trap = useRef<HTMLInputElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const doneRef = useRef<HTMLDivElement>(null)
  const focusError = useRef(false)
  useEffect(() => { startedAt.current = Date.now() }, [])
  // After a failed send, go to the first field to correct. Not while typing, when errors clear one by one.
  useEffect(() => {
    if (!focusError.current) return
    focusError.current = false
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [errors])
  // The thank-you text is shorter than the form, so it can end up above the screen: bring it into view.
  useEffect(() => {
    if (!done) return
    doneRef.current?.focus({ preventScroll: true })
    doneRef.current?.scrollIntoView({ block: 'nearest' })
  }, [done])

  const set = (k: string, v: string | boolean) => { setValues((p) => ({ ...p, [k]: v })); setErrors((p) => { const n = { ...p }; delete n[k]; return n }) }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')
    start(async () => {
      // No connection or no answer from the server: keep the form and everything typed, and say so.
      const res = await submitForm({ formId: form.id, values, trap: trap.current?.value ?? '', startedAt: startedAt.current, path: window.location.pathname, referrer: document.referrer }).catch(() => null)
      if (!res) { setFormError(form.messages.failed); return }
      if (res.ok) { setDone(res.ref); return }
      setFormError(res.message)
      focusError.current = true
      setErrors(res.fieldErrors ?? {})
    })
  }

  const inline = variant === 'inline'
  const fields = Array.isArray(form?.fields) ? form.fields.filter((f) => f && typeof f.name === 'string' && f.name.length > 0) : []
  if (fields.length === 0) return null
  if (done) {
    return (
      <div ref={doneRef} role="status" tabIndex={-1} className="scroll-my-28 outline-none">
        <p className="font-head text-2xl font-medium tracking-[-0.03em]">{form.successTitle}</p>
        <p className={'mt-2 ' + (inline ? 'text-white/75' : 'text-body')}>{form.successMessage}</p>
        {!inline && <p className="mt-4 text-sm text-body">{referenceLabel && <>{referenceLabel} </>}<span className="font-semibold text-ink">{done}</span></p>}
      </div>
    )
  }

  if (inline) {
    const f = fields[0]
    const id = uid + f.name
    const err = errors[f.name]
    return (
      <form ref={formRef} onSubmit={onSubmit} noValidate>
        <div className="flex h-12 items-center rounded-full border border-white/15 bg-white/[0.08] p-1 pl-4 focus-within:border-white/40">
          <label htmlFor={id} className="sr-only">{f.label}</label>
          <input id={id} type={f.type === 'email' ? 'email' : 'text'} autoComplete="email" placeholder={f.placeholder ?? undefined} value={String(values[f.name] ?? '')} onChange={(e) => set(f.name, e.target.value)} aria-invalid={!!err} aria-describedby={err ? id + '-err' : undefined}
            className="w-0 min-w-0 flex-1 bg-transparent text-[0.95rem] text-white outline-none placeholder:text-white/60" />
          <button type="submit" disabled={pending} className="h-full shrink-0 whitespace-nowrap rounded-full bg-white px-5 font-ui text-[0.95rem] font-medium tracking-[-0.02em] text-ink transition-colors hover:bg-white/90 disabled:opacity-60">{pending ? '…' : form.submitLabel}</button>
        </div>
        <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden"><label>{trapLabel}<input ref={trap} tabIndex={-1} autoComplete="off" defaultValue="" /></label></div>
        {(err || formError) && <p id={id + '-err'} role="alert" className="mt-2 text-sm font-medium text-orange-300">{err || formError}</p>}
      </form>
    )
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
      {fields.map((f) => {
        const id = uid + f.name
        const err = errors[f.name]
        const described = err ? id + '-err' : undefined
        const wrap = f.width === 'half' ? '' : 'sm:col-span-2'
        const label = <>{f.label}{f.required ? <span className="text-accent"> *</span> : null}</>
        const error = err && <p id={id + '-err'} role="alert" className="mt-1.5 text-[0.8rem] font-medium text-orange-700">{err}</p>
        if (f.type === 'checkbox') {
          return (
            <div key={f.id} className="sm:col-span-2">
              <label className="flex cursor-pointer items-start gap-2.5 text-sm text-body"><input type="checkbox" className="mt-0.5 size-4 rounded accent-[#9244d6]" checked={values[f.name] === true} onChange={(e) => set(f.name, e.target.checked)} aria-invalid={!!err} aria-describedby={described} /><span>{label}</span></label>
              {error}
            </div>
          )
        }
        if (f.type === 'radio') {
          return (
            <fieldset key={f.id} className={wrap} aria-describedby={described}>
              <legend className="mb-2 text-[0.8rem] font-medium">{label}</legend>
              <div className="grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
                {(Array.isArray(f.options) ? f.options : []).map((o) => (
                  <label key={o.id} className="flex cursor-pointer items-center gap-2.5 text-sm text-ink/85">
                    <input type="radio" name={id} value={o.value} checked={values[f.name] === o.value} onChange={() => set(f.name, o.value)} className="size-4 accent-[#9244d6]" />
                    {o.label}
                  </label>
                ))}
              </div>
              {error}
            </fieldset>
          )
        }
        const common = { id, name: f.name, 'aria-invalid': !!err, 'aria-describedby': described, placeholder: f.placeholder ?? undefined }
        return (
          <div key={f.id} className={wrap}>
            <label htmlFor={id} className="mb-1.5 block text-[0.8rem] font-medium">{label}</label>
            {f.type === 'textarea' ? (
              <textarea {...common} rows={6} className="field" value={String(values[f.name] ?? '')} onChange={(e) => set(f.name, e.target.value)} />
            ) : f.type === 'select' ? (
              <select {...common} data-empty={!values[f.name]} className="field" value={String(values[f.name] ?? '')} onChange={(e) => set(f.name, e.target.value)}>
                <option value="">{f.placeholder || '—'}</option>
                {(Array.isArray(f.options) ? f.options : []).map((o) => (<option key={o.id} value={o.value}>{o.label}</option>))}
              </select>
            ) : (
              <input {...common} type={f.type} className="field" autoComplete={f.type === 'email' ? 'email' : f.type === 'tel' ? 'tel' : f.name === 'name' ? 'name' : 'off'} value={String(values[f.name] ?? '')} onChange={(e) => set(f.name, e.target.value)} />
            )}
            {error}
          </div>
        )
      })}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden"><label>{trapLabel}<input ref={trap} tabIndex={-1} autoComplete="off" defaultValue="" /></label></div>
      <div className="sm:col-span-2">
        {formError && <p role="alert" className="mb-3 rounded-lg bg-orange-50 p-3 text-sm font-medium text-orange-800">{formError}</p>}
        <button type="submit" disabled={pending} className="btn btn-light !h-11 !text-[0.95rem] disabled:opacity-60">
          <ButtonFace label={pending ? '…' : form.submitLabel ?? ''} chipClassName="!size-8" iconClassName="size-3.5" />
        </button>
      </div>
    </form>
  )
}
