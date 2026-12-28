import { FaqAccordion } from '@/components/FaqAccordion'
import { CmsButton } from '@/components/ui/CmsLink'
import { chars } from '@/lib/motion'
import { list, text } from '@/lib/cms'
import type { BlockOf } from './types'

export function FaqBlock(b: BlockOf<'faq'>) {
  const items = list(b.items).filter((f) => text(f.question) && text(f.answer))
  const buttons = list(b.buttons).filter((x) => text(x.link?.label))
  if (items.length === 0) return null
  return (
    <section className="wrap py-20 lg:py-[120px]">
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="max-lg:text-center">
          {text(b.heading) && <h2 data-motion="chars" className="max-w-md text-[clamp(2.2rem,4vw,3.375rem)] max-lg:mx-auto font-medium leading-[1.093] tracking-[-0.02em] text-black">{chars(b.heading)}</h2>}
          {text(b.text) && <p data-motion="up" className="mt-6 max-w-[400px] text-sm max-lg:mx-auto leading-[1.367] tracking-[0.01em] text-[#535862]">{b.text}</p>}
          {buttons.length > 0 && <div className="mt-8 flex flex-wrap gap-3 max-lg:justify-center">{buttons.map((x) => <CmsButton key={x.id} link={x.link} />)}</div>}
        </div>
        <FaqAccordion items={items.map((f, i) => ({ id: f.id ?? String(i), question: f.question, answer: f.answer }))} />
      </div>
    </section>
  )
}
