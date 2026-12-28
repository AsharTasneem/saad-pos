import { BlogGrid } from '@/components/BlogGrid'
import { getPostsSorted, getTexts } from '@/lib/data'
import type { Post } from '@/payload-types'
import { formatDate } from '@/lib/site'
import { list, text } from '@/lib/cms'
import { pic } from '@/lib/media'
import { chars } from '@/lib/motion'
import type { BlockOf } from './types'

export async function BlogListBlock(b: BlockOf<'blogList'>) {
  // Which articles: newest / oldest / title / one category, or a manual, drag-ordered selection.
  const source = b.source ?? 'newest'
  const limit = typeof b.limit === 'number' && b.limit > 0 ? b.limit : 4
  const categoryId = b.category && typeof b.category === 'object' ? b.category.id : b.category ?? undefined
  const raw: unknown[] =
    source === 'manual' ? list(b.posts as unknown[])
    : source === 'category' ? (categoryId === undefined ? [] : await getPostsSorted('-publishedAt', limit, categoryId))
    : await getPostsSorted(source === 'oldest' ? 'publishedAt' : source === 'title' ? 'title' : '-publishedAt', limit)
  // A post card needs a slug and a title; every other part is optional and hidden when empty. Drafts never show.
  const posts = raw.filter((p): p is Post => typeof p === 'object' && p !== null && Boolean(text((p as Post).slug)) && Boolean(text((p as Post).title)) && (p as Post)._status !== 'draft')
  if (posts.length === 0) return null
  const items = posts.map((p) => {
    const img = pic(p.heroImage)
    const cat = p.category && typeof p.category === 'object' && text(p.category.slug) && text(p.category.name) ? { slug: p.category.slug, name: p.category.name } : null
    return {
      id: String(p.id), slug: p.slug, title: p.title, excerpt: text(p.excerpt) ?? '', date: p.publishedAt ? formatDate(p.publishedAt) : '', readTime: typeof p.readTime === 'number' && p.readTime > 0 ? p.readTime : null,
      category: cat,
      image: img ? { url: img.url, alt: img.alt } : null,
      author: text(p.authorName) ? { name: p.authorName as string, role: text(p.authorRole) ?? '', avatar: pic(p.authorAvatar)?.url ?? null } : null,
    }
  })
  const t = await getTexts()
  const heading = text(b.heading)
  const intro = text(b.text)
  const cards = b.style === 'cards'
  return (
    <section className={'wrap ' + (cards ? 'py-12 lg:py-16' : 'pb-20 pt-16 lg:pb-[127px] lg:pt-20')}>
      {(heading || intro) && <div className={cards ? 'mb-10' : 'mx-auto mb-12 max-w-[600px] text-center lg:mb-[60px]'}>
        {heading && <h2 data-motion="chars" className={cards ? 'text-[2rem] font-medium tracking-[-0.03em]' : 'h-lg'}>{chars(heading)}</h2>}
        {intro && <p data-motion="up" className={'lead mt-4 ' + (cards ? '' : 'mx-auto max-w-md')}>{intro}</p>}
      </div>}
      <BlogGrid posts={items} variant={cards ? 'cards' : 'simple'} showCategories={Boolean(b.showCategories)} filterLabel={t.filterArticles} allLabel={text(b.allLabel) ?? ''} readTimeLabel={text(b.readTimeLabel) ?? ''} />
    </section>
  )
}
