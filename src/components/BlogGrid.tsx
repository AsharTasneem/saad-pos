'use client'

import { stagger } from '@/lib/motion'
import Link from 'next/link'
import { useMemo, useState } from 'react'

type Post = {
  id: string; slug: string; title: string; excerpt: string; date: string; readTime: number | null
  category: { slug: string; name: string } | null
  image: { url: string; alt: string } | null
  author: { name: string; role: string; avatar: string | null } | null
}
const tints = ['from-[#dbe7ff] to-[#b8cdf5]', 'from-[#f1e3ff] to-[#d9bdf7]', 'from-[#ffe9d6] to-[#f8c3a0]', 'from-[#dcf5e4] to-[#b2e3c3]']
// Reference image heights at 315px wide: 216, 346, 241, 346.
const ratios = ['aspect-[315/216]', 'aspect-[315/346]', 'aspect-[315/241]', 'aspect-[315/346]']

export function BlogGrid({ posts, variant, showCategories, allLabel, readTimeLabel, filterLabel = '' }: { posts: Post[]; variant: 'simple' | 'cards'; showCategories: boolean; allLabel: string; readTimeLabel: string; filterLabel?: string }) {
  const [cat, setCat] = useState<string | null>(null)
  const all = useMemo(() => (Array.isArray(posts) ? posts : []), [posts])
  const cats = useMemo(() => {
    const m = new Map<string, string>()
    all.forEach((p) => p.category && m.set(p.category.slug, p.category.name))
    return [...m.entries()]
  }, [all])
  const shown = cat ? all.filter((p) => p.category?.slug === cat) : all
  if (all.length === 0) return null
  const chip = (active: boolean) => 'rounded-md border px-3 py-1.5 text-[0.8rem] font-medium transition-colors ' + (active ? 'border-[#16794a] bg-[#16794a] text-white' : 'border-line bg-white hover:border-ink/30')

  return (
    <>
      {showCategories && cats.length > 0 && allLabel && (
        <div className="mb-10 flex flex-wrap gap-2" role="group" aria-label={filterLabel || undefined}>
          <button type="button" aria-pressed={cat === null} onClick={() => setCat(null)} className={chip(cat === null)}>{allLabel}</button>
          {cats.map(([slug, name]) => (<button key={slug} type="button" aria-pressed={cat === slug} onClick={() => setCat(slug)} className={chip(cat === slug)}>{name}</button>))}
        </div>
      )}
      {variant === 'simple' ? (
        <ul className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 lg:items-start">
          {shown.map((p, i) => (
            <li key={p.id} data-motion="up" data-delay={stagger(i % 4)}>
              <Link href={'/blog/' + p.slug} className="group block max-lg:text-center">
                <div className={'mb-5 overflow-hidden rounded-[20px] bg-gradient-to-br ' + tints[i % 4] + ' ' + ratios[i % 4]}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {p.image && <img src={p.image.url} alt={p.image.alt} className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" loading="lazy" />}
                </div>
                {p.date && <p className="text-base font-medium leading-[1.127] tracking-[-0.02em] text-[#080808]">{p.date}</p>}
                <h3 className="mt-3 text-2xl font-medium leading-[1.067] tracking-[-0.02em] text-[#080808]">{p.title}</h3>
                {p.excerpt && <p className="mt-2.5 text-base leading-[1.267] tracking-[0.01em] text-[#6e6e6e]">{p.excerpt}</p>}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((p, i) => (
            <li key={p.id} data-motion="up" data-delay={stagger(i % 3)}>
              <Link href={'/blog/' + p.slug} className="group flex h-full flex-col rounded-[1.1rem] border border-line bg-softer p-2 transition-colors hover:border-ink/15">
                <div className={'aspect-[3/2] overflow-hidden rounded-xl bg-gradient-to-br ' + tints[i % 4]}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {p.image && <img src={p.image.url} alt={p.image.alt} className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" loading="lazy" />}
                </div>
                <div className="flex flex-1 flex-col px-3 pb-3 pt-4">
                  {(p.date || (p.readTime && readTimeLabel)) && <p className="text-sm font-medium">{p.date}{p.readTime && readTimeLabel ? <>{p.date ? ' ' : ''}{p.date && <span aria-hidden>• </span>}{p.readTime} {readTimeLabel}</> : null}</p>}
                  <h3 className="mt-2 text-[1.35rem] font-medium leading-tight tracking-[-0.03em]">{p.title}</h3>
                  {p.excerpt ? <p className="lead mt-2 flex-1 text-[0.95rem]">{p.excerpt}</p> : <span className="flex-1" />}
                  {p.author && (
                    <p className="mt-5 flex items-center gap-3">
                      {p.author.avatar ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.author.avatar} alt="" className="size-9 rounded-full object-cover" />
                      ) : (
                        <span className="grid size-9 place-items-center rounded-full bg-accent-tint text-sm font-semibold text-accent-deep">{p.author.name.slice(0, 1)}</span>
                      )}
                      <span className="text-[1.05rem] tracking-[-0.02em]">{p.author.name}</span>
                      {p.author.role && <span className="text-sm text-body"><span aria-hidden>• </span>{p.author.role}</span>}
                    </p>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
