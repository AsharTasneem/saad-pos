import Link from 'next/link'
import { TileScene, type SceneType } from '@/components/TileScene'
import { CmsMedia } from '@/components/ui/CmsMedia'
import { list, text } from '@/lib/cms'
import { chars } from '@/lib/motion'
import { getHeader } from '@/lib/data'
import { linkHref } from '@/lib/links'
import { pic, pics } from '@/lib/media'
import type { BlockOf } from './types'

/** Feature tiles: dashed-rule grid, picture or animated scene on top, title and text below (reference: 660 x 471 cells, 34px padding). */
export async function TileGridBlock(b: BlockOf<'tileGrid'>) {
  const cols = b.columns === '3' ? 'md:grid-cols-3' : 'md:grid-cols-2'
  const items = list(b.items).filter((it) => text(it.title))
  if (items.length === 0) return null
  const heading = text(b.heading)
  const intro = text(b.text)
  const needsLogo = items.some((it) => it.scene?.type === 'orbit' || it.scene?.type === 'qr')
  const logo = needsLogo ? pic((await getHeader()).logo) : null
  return (
    <section className="wrap py-20 lg:py-[130px] internal:lg:py-[120px]">
      {(heading || intro) && (
        <div className="mx-auto mb-12 max-w-[640px] text-center lg:mb-[60px]">
          {heading && <h2 data-motion="chars" className="h-lg">{chars(heading)}</h2>}
          {intro && <p data-motion="up" className="mx-auto mt-6 max-w-[529px] text-base leading-[1.267] tracking-[0.01em] text-[#535862]">{intro}</p>}
        </div>
      )}
      {/* Inner pages: separate cards after the reference Products page; home keeps the dashed-rule grid. */}
      <ul className={'grid border-l border-t border-dashed border-[#d5d6d9] internal:gap-5 internal:border-0 ' + cols}>
        {items.map((it) => {
          const scene = it.scene?.type && it.scene.type !== 'none' ? (it.scene.type as SceneType) : null
          const body = (
            <>
              {scene ? (
                <TileScene type={scene} layers={pics(it.scene?.layers)} label={text(it.scene?.label)} logo={logo} screen={it.scene?.screen} />
              ) : (
                <div className="grid h-[260px] place-items-center overflow-hidden [mask-image:linear-gradient(to_bottom,#000_78%,transparent)] lg:h-[300px] internal:rounded-[18px] internal:border internal:border-[#f0f0f0] internal:bg-white internal:shadow-[0_1px_2px_rgba(10,13,18,0.04)] internal:[mask-image:none]! internal:lg:h-[280px]"><div className="grid w-full max-w-md place-items-center">{/* Picture tiles are only used on inner pages; home tiles are animated scenes. */}<CmsMedia media={it.media} className="mx-auto h-auto max-h-[210px] w-auto object-contain lg:max-h-[230px]" /></div></div>
              )}
              <div className="mt-8 max-lg:text-center lg:mt-[50px] internal:mt-0 internal:px-4 internal:pb-4 internal:pt-6 internal:text-center internal:lg:mt-0">
                <h3 className="text-[1.375rem] font-medium leading-[1.033] tracking-[-0.03em] text-[#0a0d12] lg:text-2xl internal:text-xl internal:lg:text-xl">{it.title}</h3>
                {text(it.text) && <p className="mt-2 text-base leading-[1.267] tracking-[0.01em] text-[#535862] internal:mx-auto internal:max-w-[320px] internal:text-sm internal:leading-[1.4]">{it.text}</p>}
              </div>
            </>
          )
          return (
            <li key={it.id} className="border-b border-r border-dashed border-[#d5d6d9] bg-white p-5 sm:p-[34px] internal:rounded-[24px] internal:border internal:border-solid internal:border-[#efefef] internal:bg-[#fafafa] internal:p-2.5 internal:sm:p-2.5 internal:transition-colors internal:hover:border-[#e2e2e2]">
              {(() => {
                const href = linkHref(it.link as never)
                return href ? <Link href={href} className="block" target={it.link?.newTab ? '_blank' : undefined} rel={it.link?.newTab ? 'noopener noreferrer' : undefined}>{body}</Link> : body
              })()}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
