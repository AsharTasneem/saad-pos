import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { BlogListBlock } from '@/blocks/BlogList'
import { JsonLd } from '@/components/JsonLd'
import { RichText } from '@/components/RichText'
import { getPost, getPosts, getSettings, getTexts } from '@/lib/data'
import { pageMetadata } from '@/lib/metadata'
import { formatDate, siteUrl } from '@/lib/site'
import { pic } from '@/lib/media'
import { list, text } from '@/lib/cms'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return list(await getPosts()).filter((p) => text(p.slug)).map((p) => ({ slug: p.slug }))
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPost((await params).slug)
  return p ? pageMetadata({ title: p.metaTitle ?? p.title, description: p.metaDescription ?? p.excerpt, path: '/blog/' + p.slug, image: p.heroImage }) : {}
}

export default async function PostPage({ params }: Props) {
  const [p, s, t] = await Promise.all([getPost((await params).slug), getSettings(), getTexts()])
  if (!p || !text(p.title)) notFound()
  const hero = pic(p.heroImage)
  const avatar = pic(p.authorAvatar)
  const date = p.publishedAt ? formatDate(p.publishedAt) : null
  const category = p.category && typeof p.category === 'object' ? p.category : null
  const meta = [date, text(category?.name)].filter(Boolean).join(' · ')
  // Up to three other articles, the ones from the same category first.
  const others = list(await getPosts()).filter((o) => o.id !== p.id && text(o.slug) && text(o.title))
  const same = (o: (typeof others)[number]) => category !== null && o.category !== null && typeof o.category === 'object' && o.category?.id === category.id
  const more = [...others.filter(same), ...others.filter((o) => !same(o))].slice(0, 3)
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Article', headline: p.title, description: p.excerpt, datePublished: p.publishedAt, dateModified: p.updatedAt, mainEntityOfPage: siteUrl + '/blog/' + p.slug, publisher: { '@type': 'Organization', name: s.businessName } }} />
      {/* Reference article layout: date and title on white, wide picture, author column beside the text. */}
      <article className="page-internal">
        <header className="wrap pb-10 pt-32 max-lg:text-center lg:pt-[150px]">
          {(t.allArticles || meta) && (
            <p className="text-base font-medium tracking-[-0.02em] text-[#080808]">
              {t.allArticles && <Link href="/blog" className="underline-offset-4 hover:underline">{t.allArticles}</Link>}
              {t.allArticles && meta && ' · '}{meta}
            </p>
          )}
          <h1 className="mt-3 max-w-4xl text-[clamp(2.2rem,4vw,3rem)] max-lg:mx-auto font-medium leading-[1.1] tracking-[-0.03em] text-black">{p.title}</h1>
          {text(p.excerpt) && <p className="mt-4 max-w-2xl text-base leading-[1.4] text-[#535862] max-lg:mx-auto">{p.excerpt}</p>}
        </header>
        {hero && (
          <div className="wrap">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={hero.url} alt={hero.alt} className="aspect-[1320/540] w-full rounded-[20px] object-cover" fetchPriority="high" />
          </div>
        )}
        <div className="wrap grid gap-10 py-12 lg:grid-cols-[1fr_2fr] lg:gap-16 lg:pb-[120px] lg:pt-[60px]">
          <aside className="space-y-6 max-lg:flex max-lg:flex-col max-lg:items-center max-lg:text-center">
            {text(p.authorName) && (
              <div className="flex items-center gap-3">
                {avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={avatar.url} alt="" className="size-12 rounded-full object-cover" />
                ) : (
                  <span className="grid size-12 place-items-center rounded-full bg-accent-tint font-semibold text-accent-deep">{p.authorName!.slice(0, 1)}</span>
                )}
                <div><p className="text-lg font-medium tracking-[-0.02em] text-black">{p.authorName}</p>{text(p.authorRole) && <p className="text-sm text-[#535862]">{p.authorRole}</p>}</div>
              </div>
            )}
            {p.category && typeof p.category === 'object' && text(p.category.name) && <p className="w-fit rounded-md border border-[#e9eaeb] px-3 py-1 text-xs font-medium text-[#414651]">{p.category.name}</p>}
          </aside>
          <div><RichText data={p.content} /></div>
        </div>
      </article>
      {more.length > 0 && <BlogListBlock blockType="blogList" source="manual" posts={more} style="cards" heading={t.moreArticles} />}
    </>
  )
}
