import { DynamicForm } from '@/components/DynamicForm'
import { getForm, getTexts } from '@/lib/data'
import { hasItems, text } from '@/lib/cms'
import { chars } from '@/lib/motion'
import type { BlockOf } from './types'

export async function FormBlock(b: BlockOf<'form'>) {
  const id = b.form && typeof b.form === 'object' ? b.form.id : b.form
  if (id === null || id === undefined) return null
  const form = await getForm(id).catch(() => null)
  if (!form || !hasItems(form.fields)) return null
  const t = await getTexts()
  const heading = text(b.heading)
  const intro = text(b.text)
  const map = b.layout === 'map' && text(b.mapEmbedUrl) && b.mapEmbedUrl && /^https:\/\/(www\.)?google\.com\/maps\/embed/.test(b.mapEmbedUrl) ? b.mapEmbedUrl : null
  return (
    <section className="wrap py-14 lg:py-[100px]">
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-12">
        {map ? (
          <iframe src={map} title={heading ?? (t.mapTitle || undefined)} className="min-h-[24rem] w-full rounded-xl border border-line lg:h-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        ) : (
          <div className="max-lg:text-center">
            {heading && <h2 data-motion="chars" className="text-[clamp(2rem,3.4vw,2.25rem)] font-medium leading-[1.15] tracking-[-0.03em] text-black lg:text-[2.25rem]">{chars(heading)}</h2>}
            {intro && <p data-motion="up" className="mt-3 max-w-md text-base max-lg:mx-auto leading-[1.267] tracking-[0.01em] text-[#717680]">{intro}</p>}
          </div>
        )}
        <div>
          {map && heading && <h2 className="text-[2rem] font-medium tracking-[-0.03em]">{heading}</h2>}
          {map && intro && <p className="lead mt-2">{intro}</p>}
          <div data-motion="up" data-delay="0.15" className={map ? 'mt-7' : ''}><DynamicForm form={form} referenceLabel={t.formReference} trapLabel={t.spamTrap} /></div>
        </div>
      </div>
    </section>
  )
}
