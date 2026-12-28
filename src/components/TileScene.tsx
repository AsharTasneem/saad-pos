/* eslint-disable @next/next/no-img-element */
import type { CSSProperties, ReactNode } from 'react'
import type { Pic } from '@/lib/media'
import { LogoMark } from './Logo'
import { PHONE_MASK, PHONE_SHAPES } from './scenePhoneFrame'

/**
 * Looping feature-tile pictures, rebuilt from the reference design.
 * Everything sits on a 592 x 300 stage that scales with the tile (1 stage px = var(--u)).
 * Positions and timings were measured on the reference; the keyframes live in globals.css.
 * Every picture comes from the CMS (tile → Animated picture → layers).
 */
const box = (x: number, y: number, w: number, h: number, extra: CSSProperties = {}): CSSProperties => ({
  left: 'calc(var(--u) * ' + x + ')', top: 'calc(var(--u) * ' + y + ')', width: 'calc(var(--u) * ' + w + ')', height: 'calc(var(--u) * ' + h + ')', ...extra,
})

function Img({ p, style, className = '', fit = 'contain' }: { p?: Pic; style: CSSProperties; className?: string; fit?: 'contain' | 'cover' }) {
  if (!p) return null
  return <img src={p.url} alt="" loading="lazy" decoding="async" className={'absolute ' + className} style={{ ...style, objectFit: fit }} />
}

function Brand({ logo }: { logo: Pic | null }) {
  return logo ? <img src={logo.url} alt="" className="h-[62%] w-auto object-contain" /> : <LogoMark className="h-[62%] w-auto text-brand" />
}

function Orbit({ layers, label, logo }: { layers: Pic[]; label?: string | null; logo: Pic | null }) {
  const [arc, ...logos] = layers
  return (
    <>
      <Img p={arc} style={box(0, 0, 592, 326)} fit="cover" />
      {logos.slice(0, 5).map((p, k) => (
        <span key={k} className="scene-orbit absolute left-0 top-0 z-[1] grid place-items-center rounded-[105%/96%] bg-white shadow-[inset_0_1px_0_#fff,0_2.77px_2.21px_rgba(0,0,0,0.02)]" style={{ width: 'calc(var(--u) * 47)', height: 'calc(var(--u) * 52)', ['--k' as string]: 4 - k }}>
          <img src={p.url} alt="" className="object-contain" style={{ width: 'calc(var(--u) * 26)', height: 'calc(var(--u) * 24)' }} />
        </span>
      ))}
      {label && (
        <span className="absolute z-[1] grid place-items-center rounded-full border border-[#e9e9eb] bg-[#0a0c12] font-medium text-[#fafafa]" style={box(285, 84, 71, 71, { fontSize: 'calc(var(--u) * 20)', letterSpacing: '-0.01em' })}>{label}</span>
      )}
      <span className="absolute z-[1] grid place-items-center rounded-full bg-white shadow-[0_8px_12px_rgba(0,0,0,0.1),0_20px_24px_rgba(0,0,0,0.08)]" style={box(264, 191, 107, 104)}>
        <span className="grid h-[64%] w-[60%] place-items-center [&>*]:h-full"><Brand logo={logo} /></span>
      </span>
    </>
  )
}

function Slide({ layers }: { layers: Pic[] }) {
  const [art, card] = layers
  return (
    <>
      <Img p={art} className="scene-slide-art" style={box(52, 13, 284, 274)} />
      <Img p={card} className="scene-slide-card [filter:drop-shadow(0_75px_43px_rgba(0,0,0,0.19))]" style={box(225, 39, 332, 101)} />
    </>
  )
}

export type PhoneScreen = { title?: string | null; date?: string | null; period?: string | null; rows?: { name?: string | null; detail?: string | null; value?: number | null }[] | null }

const ROW_STEP = 66.216
const AVATARS: [string, string][] = [['#ED297B', '#F7F2F2'], ['#7AB5FE', '#102D23'], ['#34BB5F', '#F7F2F2']]
const clean = (s?: string | null) => (typeof s === 'string' && s.trim() ? s.trim() : '')
/** Font size that keeps a line inside its space: full size up to `fit` characters, then shrinks. */
const fitSize = (s: string, size: number, fit: number) => (s.length > fit ? (size * fit) / s.length : size)

/** The phone's "Team activity" screen, drawn as real text so the heading, date, button and rows come from the CMS. */
function PhoneScreenSvg({ screen }: { screen: PhoneScreen }) {
  const title = clean(screen.title), date = clean(screen.date), period = clean(screen.period)
  const rows = (Array.isArray(screen.rows) ? screen.rows : []).filter((r) => r && clean(r.name)).slice(0, 3)
  const font = { fontFamily: 'var(--font-num), system-ui, sans-serif' }
  return (
    <svg viewBox="0 0 439 300" className="scene-phone-body absolute" style={box(63, 1, 437, 299)} fill="none" aria-hidden>
      <defs dangerouslySetInnerHTML={{ __html: PHONE_MASK }} />
      <g mask="url(#scene-phone-mask)" style={font}>
        <g dangerouslySetInnerHTML={{ __html: PHONE_SHAPES }} />
        {title && <text x="99.4" y="119.5" fill="#323338" fontSize={fitSize(title, 13, 15)} fontWeight="500">{title}</text>}
        {date && <text x="218.8" y="117.8" fill="#323338" fontSize={fitSize(date, 10, 13)}>{date}</text>}
        {period && <text x="340.3" y="118" fill="#061E1F" fontSize={fitSize(period, 10, 6)} fontWeight="500" textAnchor="middle">{period}</text>}
        {rows.map((r, i) => {
          const dy = i * ROW_STEP
          const name = clean(r.name), detail = clean(r.detail)
          const v = typeof r.value === 'number' ? Math.max(0, Math.min(100, Math.round(r.value))) : null
          const [, ink] = AVATARS[i]
          return (
            <g key={i}>
              <text x="122.8" y={180.8 + dy} fill={ink} fontSize="18" fontWeight="500" textAnchor="middle">{name.charAt(0).toUpperCase()}</text>
              <text x="159.5" y={169.7 + dy} fill="#323338" fontSize={fitSize(name, 12.5, 18)} fontWeight="600">{name}</text>
              {detail && <text x="159.5" y={189 + dy} fill="#5B5C60" fontSize={fitSize(detail, 10, 26)}>{detail}</text>}
              {v !== null && (
                <>
                  <circle cx="346.737" cy={174.288 + dy} r="19.42" stroke="#EFF5F5" strokeWidth="3.5" strokeLinecap="round" pathLength={100} strokeDasharray={v + ' 100'} transform={'rotate(-90 346.737 ' + (174.288 + dy) + ')'} />
                  <text x="346.5" y={178.7 + dy} fill="#323338" fontSize="12" fontWeight="500" textAnchor="middle">{v}%</text>
                </>
              )}
            </g>
          )
        })}
      </g>
    </svg>
  )
}

function Phone({ layers, screen }: { layers: Pic[]; screen?: PhoneScreen | null }) {
  const [phone, top, side, pill] = layers
  const fade = 'linear-gradient(rgba(255,255,255,0) 0%, #fff 100%)'
  // Text filled in under "Phone screen" draws the screen live; otherwise the uploaded phone picture is used.
  const live = screen && (clean(screen.title) || clean(screen.date))
  return (
    <>
      {live ? <PhoneScreenSvg screen={screen} /> : <Img p={phone} className="scene-phone-body" style={box(63, 1, 437, 299)} />}
      <span className="scene-phone-veil absolute backdrop-blur-[2px]" style={box(139, 125, 326, 152, { backgroundImage: fade })} />
      <span className="scene-phone-edge absolute" style={box(125, 280, 342, 20, { backgroundImage: fade })} />
      <span className="absolute" style={box(153, 300, 342, 20, { backgroundImage: fade })} />
      <Img p={top} fit="cover" className="scene-phone-top [filter:drop-shadow(-20px_24px_19px_rgba(0,0,0,0.18))]" style={box(36, 43, 237, 71)} />
      <Img p={side} fit="cover" className="scene-phone-side" style={box(314, 189, 237, 73)} />
      <Img p={pill} fit="cover" className="scene-phone-pill" style={box(62, 212, 101, 45)} />
    </>
  )
}

function Qr({ layers, logo }: { layers: Pic[]; logo: Pic | null }) {
  const [code, pill] = layers
  return (
    <>
      <span className="scene-qr-grow absolute rounded-[calc(var(--u)*30)] border border-[#ddd]" style={box(139, 9, 314, 325)} />
      <Img p={code} className="scene-qr-grow" style={box(204, 46, 184, 207)} />
      <span className="scene-qr-grow absolute" style={box(189, 166, 213, 71)}>
        <span className="absolute inset-x-0 top-0 h-[97%] bg-[linear-gradient(rgba(231,231,231,0.4)_0%,rgba(150,157,155,0)_100%)] backdrop-blur-[2.5px]" />
        <span className="absolute inset-x-0 top-0 h-[5.6%] rounded-full bg-[#cecece]" />
      </span>
      <span className="absolute" style={box(-59, 199, 651, 99, { backgroundImage: 'linear-gradient(rgba(255,255,255,0) 0%, #fff 100%)' })} />
      <Img p={pill} className="scene-qr-right [filter:drop-shadow(0_0_1px_rgba(0,0,0,0.15))_drop-shadow(0_24px_11px_rgba(0,0,0,0.15))]" style={box(423, 195, 124, 67)} />
      <span className="scene-qr-left absolute grid place-items-center rounded-full bg-white [filter:drop-shadow(0_1px_3px_rgba(0,0,0,0.1))_drop-shadow(0_24px_15px_rgba(0,0,0,0.11))]" style={box(59, 72, 142, 59)}>
        <Brand logo={logo} />
      </span>
    </>
  )
}

export type SceneType = 'orbit' | 'slide' | 'phone' | 'qr'

export function TileScene({ type, layers, label, logo, screen }: { type: SceneType; layers: Pic[]; label?: string | null; logo: Pic | null; screen?: PhoneScreen | null }) {
  let body: ReactNode = null
  if (type === 'orbit') body = <Orbit layers={layers} label={label} logo={logo} />
  if (type === 'slide') body = <Slide layers={layers} />
  if (type === 'phone') body = <Phone layers={layers} screen={screen} />
  if (type === 'qr') body = <Qr layers={layers} logo={logo} />
  return (
    <div className="scene" aria-hidden>
      <div className="scene-stage">{body}</div>
    </div>
  )
}
