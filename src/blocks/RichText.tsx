import { RichText, hasRichText } from '@/components/RichText'
import { text } from '@/lib/cms'
import type { BlockOf } from './types'

export function RichTextBlock(b: BlockOf<'richText'>) {
  if (!hasRichText(b.content) && !text(b.heading)) return null
  return (
    <section className={'wrap py-14 lg:pb-[120px] lg:pt-20 [&>*]:mx-auto [&>*]:max-w-[860px] ' + (b.align === 'center' ? 'text-center' : '')}>
      {text(b.heading) && <h2 className="mb-6 text-[2rem] font-medium leading-[1.15] tracking-[-0.03em]">{b.heading}</h2>}
      <RichText data={b.content} />
    </section>
  )
}
