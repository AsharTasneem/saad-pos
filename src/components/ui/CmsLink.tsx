import Link from 'next/link'
import { hrefOf, isExternal } from '@/lib/links'
import { text } from '@/lib/cms'
import { ButtonFace } from './ButtonFace'

type L = { type?: string | null; url?: string | null; label?: string | null; newTab?: boolean | null; page?: unknown; appearance?: string | null }

export function CmsButton({ link, className = '' }: { link?: L | null; className?: string }) {
  if (!link || !text(link.label)) return null
  const href = hrefOf(link as never)
  if (href === '#') return null
  const cls = 'btn btn-' + (link.appearance || 'dark') + ' ' + className
  const inner = <ButtonFace label={link.label as string} />
  return isExternal(href) || link.newTab
    ? <a href={href} className={cls} target={link.newTab ? '_blank' : undefined} rel={link.newTab ? 'noopener noreferrer' : undefined}>{inner}</a>
    : <Link href={href} className={cls}>{inner}</Link>
}

export function CmsTextLink({ link, className = '' }: { link?: L | null; className?: string }) {
  if (!link || !text(link.label)) return null
  const href = hrefOf(link as never)
  if (href === '#') return null
  return isExternal(href) || link.newTab
    ? <a href={href} className={className} target={link.newTab ? '_blank' : undefined} rel={link.newTab ? 'noopener noreferrer' : undefined}>{link.label}</a>
    : <Link href={href} className={className}>{link.label}</Link>
}
