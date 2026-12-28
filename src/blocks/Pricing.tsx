import { PricingPlans } from '@/components/PricingPlans'
import { getTexts } from '@/lib/data'
import { hrefOf } from '@/lib/links'
import { chars } from '@/lib/motion'
import { list, text } from '@/lib/cms'
import type { BlockOf } from './types'

export async function PricingBlock(b: BlockOf<'pricing'>) {
  // A plan needs a name and a monthly price; empty features are dropped.
  const plans = list(b.plans).filter((p) => text(p.name) && text(p.monthlyPrice)).map((p) => ({ id: String(p.id), name: p.name, description: text(p.description), monthly: p.monthlyPrice, annual: text(p.annualPrice), period: text(p.period), ctaLabel: text(p.ctaLabel), href: hrefOf(p.ctaLink as never), featuresHeading: text(p.featuresHeading), features: list(p.features).map((f) => text(f.text)).filter((f): f is string => f !== null) }))
  if (plans.length === 0) return null
  const t = await getTexts()
  return (
    <section className="bg-softer">
      <div className="wrap py-20 lg:py-28">
        <div className="mx-auto mb-8 max-w-2xl text-center">
          {text(b.heading) && <h2 data-motion="chars" className="h-lg">{chars(b.heading)}</h2>}
          {text(b.text) && <p data-motion="up" className="lead mx-auto mt-4 max-w-md">{b.text}</p>}
        </div>
        <div data-motion="up"><PricingPlans plans={plans} monthlyLabel={text(b.monthlyLabel) ?? ''} annualLabel={text(b.annualLabel) ?? ''} billingLabel={t.billingPeriod} /></div>
      </div>
    </section>
  )
}
