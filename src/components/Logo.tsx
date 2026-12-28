import type { Media } from '@/payload-types'

/** Original eight-point mark, drawn in code. Replace it by uploading a logo in Header settings. */
export function LogoMark({ className = 'size-8' }: { className?: string }) {
  const arms = [0, 45, 90, 135, 180, 225, 270, 315]
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <g fill="currentColor">
        {arms.map((a) => (
          <rect key={a} x="18" y="2" width="4" height="13" rx="2" transform={'rotate(' + a + ' 20 20)'} />
        ))}
        <circle cx="20" cy="20" r="3" />
      </g>
    </svg>
  )
}

export function Logo({ text, image, light = false, size = 'md' }: { text: string; image?: Media | number | string | null; light?: boolean; size?: 'sm' | 'md' }) {
  const img = image && typeof image === 'object' && image.url ? image : null
  return (
    <span className="inline-flex items-center gap-2">
      {img ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={img.url!} alt="" className={size === 'sm' ? 'h-6 w-auto' : 'h-8 w-auto'} />
      ) : (
        <LogoMark className={(size === 'sm' ? 'size-6 ' : 'size-8 ') + (light ? 'text-white' : 'text-brand')} />
      )}
      {typeof text === 'string' && text.trim() && <span className={(size === 'sm' ? 'text-base ' : 'text-[1.35rem] ') + 'font-head font-medium tracking-[-0.03em] ' + (light ? 'text-white' : 'text-ink')}>{text}</span>}
    </span>
  )
}
