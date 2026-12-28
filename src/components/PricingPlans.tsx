'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Icon } from './ui/Icon'

type Plan = { id: string; name: string; description?: string | null; monthly: string; annual?: string | null; period?: string | null; ctaLabel?: string | null; href: string; featuresHeading?: string | null; features: string[] }

export function PricingPlans({ plans, monthlyLabel, annualLabel, billingLabel = '' }: { plans: Plan[]; monthlyLabel: string; annualLabel: string; billingLabel?: string }) {
  const [annual, setAnnual] = useState(false)
  const list = Array.isArray(plans) ? plans : []
  if (list.length === 0) return null
  // The switch needs both labels; without them only monthly prices show.
  const hasAnnual = Boolean(monthlyLabel && annualLabel) && list.some((p) => p.annual)
  return (
    <>
      {hasAnnual && (
        <div className="mx-auto mb-12 flex w-fit rounded-full border border-line bg-white p-1" role="group" aria-label={billingLabel || undefined}>
          {[false, true].map((v) => (
            <button key={String(v)} type="button" aria-pressed={annual === v} onClick={() => setAnnual(v)} className={'rounded-full px-5 py-2 text-[1.05rem] transition-colors duration-300 ' + (annual === v ? 'bg-ink text-white' : 'text-ink hover:bg-soft')}>{v ? annualLabel : monthlyLabel}</button>
          ))}
        </div>
      )}
      <div className={'grid overflow-hidden rounded-xl bg-soft ' + (['', 'md:grid-cols-1', 'md:grid-cols-2', 'md:grid-cols-3'][Math.min(list.length, 3)] ?? 'md:grid-cols-3')}>
        {list.map((p) => (
          <div key={p.id} className="flex flex-col border-line md:border-r md:last:border-r-0">
            <div className="p-8">
              <h3 className="text-2xl font-medium tracking-[-0.03em]">{p.name}</h3>
              {p.description && <p className="lead mt-2">{p.description}</p>}
              <p className="mt-10 font-head text-[4rem] font-semibold leading-none tracking-[-0.04em]">{annual && p.annual ? p.annual : p.monthly}</p>
              {p.period && <p className="mt-3 text-body">{p.period}</p>}
              {p.ctaLabel && p.href && p.href !== '#' && <Link href={p.href} className="mt-6 flex h-12 items-center justify-between rounded-full border border-[#d4d4d8] bg-soft px-6 text-[1.05rem] text-[#7e7e7e] transition-colors duration-300 hover:border-[#7e56d8] hover:bg-[#7e56d8] hover:text-white">{p.ctaLabel}<Icon name="arrow-right" className="size-4" strokeWidth={2} /></Link>}
            </div>
            {(p.featuresHeading || (Array.isArray(p.features) && p.features.length > 0)) && <div className="flex-1 border-t border-line bg-softer p-8">
              {p.featuresHeading && <p className="text-lg font-medium">{p.featuresHeading}</p>}
              {Array.isArray(p.features) && p.features.length > 0 && <ul className="mt-4 space-y-2.5">
                {p.features.map((f) => (<li key={f} className="flex items-center gap-2.5 text-[1.02rem]"><span aria-hidden className="grid size-4 place-items-center rounded-full border border-ink/60 text-[0.6rem]">✓</span>{f}</li>))}
              </ul>}
            </div>}
          </div>
        ))}
      </div>
    </>
  )
}
