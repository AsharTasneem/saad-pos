// Original illustrations, drawn with HTML and SVG. They stand in until real pictures are uploaded in the CMS.
import { Icon } from './Icon'

const dollars = (s: string) => <span className="font-head font-semibold tracking-tight">{s}</span>

export function PhoneIllustration() {
  return (
    <div className="mx-auto w-[15.5rem] rotate-[-6deg] rounded-[2.6rem] bg-ink p-2.5 text-ink shadow-[0_40px_80px_-30px_rgba(10,12,18,0.6)]" aria-hidden>
      <div className="rounded-[2.1rem] bg-white p-4 pb-5">
        <div className="mx-auto mb-4 h-1.5 w-16 rounded-full bg-line" />
        <p className="text-xs text-muted">Today's sales</p>
        <p className="mt-1 text-3xl">{dollars('$4,550.00')}</p>
        <div className="mt-3 flex h-16 items-end gap-1.5">
          {[30, 52, 40, 70, 58, 86, 64].map((h, i) => (<span key={i} className={'flex-1 rounded-md ' + (i === 5 ? 'bg-accent' : 'bg-accent-tint')} style={{ height: h + '%' }} />))}
        </div>
        <ul className="mt-4 space-y-2.5 text-sm">
          {[['Card, in store', '$38.20'], ['Tap to pay', '$12.00'], ['Online order', '$64.90']].map(([a, b]) => (
            <li key={a} className="flex items-center justify-between rounded-xl bg-soft px-3 py-2.5"><span>{a}</span><span className="font-semibold">{b}</span></li>
          ))}
        </ul>
        <div className="mt-4 grid place-items-center rounded-full bg-accent py-3 text-sm font-semibold text-white">Charge</div>
      </div>
    </div>
  )
}

export function TerminalIllustration() {
  return (
    <div className="mx-auto w-60" aria-hidden>
      <div className="rounded-[1.6rem] bg-ink p-3 shadow-[0_30px_60px_-28px_rgba(10,12,18,0.55)]">
        <div className="rounded-2xl bg-gradient-to-b from-[#1d2330] to-[#0f131c] p-4 text-white">
          <p className="text-xs text-white/60">Total</p>
          <p className="mt-1 text-3xl">{dollars('$24.50')}</p>
          <p className="mt-3 flex items-center gap-2 text-xs text-white/70"><Icon name="wifi" className="size-4 rotate-90" /> Tap, insert or swipe</p>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {Array.from({ length: 9 }).map((_, i) => (<span key={i} className="h-7 rounded-lg bg-white/10" />))}
        </div>
        <div className="mt-3 flex gap-2"><span className="h-8 flex-1 rounded-lg bg-red-400/80" /><span className="h-8 flex-1 rounded-lg bg-yellow-300/80" /><span className="h-8 flex-1 rounded-lg bg-emerald-400/80" /></div>
      </div>
      <div className="mx-auto h-4 w-24 rounded-b-xl bg-ink/90" />
      <div className="mx-auto h-2.5 w-36 rounded-full bg-ink/10 blur-[2px]" />
    </div>
  )
}

export function DashboardIllustration() {
  const tiles = [['Upcoming', '5', 'bg-accent-tint text-accent', 'clock'], ['Completed', '1', 'bg-emerald-100 text-emerald-600', 'badge-check'], ['Cancelled', '1', 'bg-red-100 text-red-500', 'lock'], ['Total revenue', '$50', 'bg-blue-100 text-blue-600', 'banknote']]
  return (
    <div className="glass mx-auto grid w-full max-w-[26rem] grid-cols-2 gap-3 p-4" aria-hidden>
      {tiles.map(([label, v, tone, icon]) => (
        <div key={label} className="rounded-3xl bg-white p-4">
          <span className={'grid size-11 place-items-center rounded-full ' + tone}><Icon name={icon} className="size-5" /></span>
          <p className="mt-7 text-sm text-muted">{label}</p>
          <p className="text-2xl font-semibold">{v}</p>
        </div>
      ))}
    </div>
  )
}

export function CheckoutIllustration() {
  return (
    <div className="glass mx-auto w-full max-w-[24rem] p-4" aria-hidden>
      <div className="rounded-3xl bg-white p-4 text-sm">
        <div className="mb-4 inline-flex rounded-full bg-soft p-1"><span className="rounded-full bg-white px-4 py-1.5 font-medium shadow-sm">Pay by card</span><span className="px-4 py-1.5 text-muted">Pay by link</span></div>
        <p className="mb-1.5 text-muted">Email address</p><div className="mb-3 rounded-xl border border-line px-3 py-2.5 text-muted">name@example.com</div>
        <p className="mb-1.5 text-muted">Card details</p><div className="mb-4 flex items-center justify-between rounded-xl border border-line px-3 py-2.5 text-muted"><span className="flex items-center gap-2"><Icon name="card" className="size-4" /> Card number</span><span>MM/YY</span></div>
        <div className="grid place-items-center rounded-full bg-accent py-3 font-semibold text-white">Pay now</div>
      </div>
    </div>
  )
}

export function QrIllustration() {
  const cells = Array.from({ length: 169 }, (_, i) => { const x = i % 13, y = Math.floor(i / 13); const finder = (x < 4 && y < 4) || (x > 8 && y < 4) || (x < 4 && y > 8); return finder ? (x % 3 === 1 && y % 3 === 1) || x === 0 || y === 0 || x === 3 || y === 3 || x === 9 || x === 12 || y === 9 || y === 12 : (x * 7 + y * 13 + x * y) % 5 < 2 })
  return (
    <div className="relative mx-auto w-52 rounded-[1.8rem] border border-line bg-white p-5 shadow-[0_20px_40px_-24px_rgba(10,12,18,0.3)]" aria-hidden>
      <svg viewBox="0 0 13 13" className="w-full" shapeRendering="crispEdges">{cells.map((on, i) => on ? <rect key={i} x={i % 13} y={Math.floor(i / 13)} width="1" height="1" fill="#0a0c12" /> : null)}</svg>
      <div className="absolute inset-x-3 top-1/2 h-0.5 bg-accent/70" />
      <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-ink px-3 py-1 text-xs font-medium text-white">Scan to pay</span>
    </div>
  )
}

// Five original marks travel along the outer arc, as in a payments "integrations" card.
const orbitMarks = [
  <svg key="a" viewBox="0 0 24 24" className="size-5"><rect x="3" y="3" width="18" height="18" rx="5" fill="#ef3b2d" /><path d="M7 15h10M7 12h10M9 9h6" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" /></svg>,
  <svg key="b" viewBox="0 0 24 24" className="size-5"><path d="M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5z" fill="none" stroke="#1f3cff" strokeWidth="3" strokeLinejoin="round" /></svg>,
  <svg key="c" viewBox="0 0 24 24" className="size-5"><rect x="3" y="3" width="18" height="18" rx="4" fill="#3b2a8f" /><path d="M3 12L12 3h9L3 21z" fill="#22d3c5" /></svg>,
  <svg key="d" viewBox="0 0 24 24" className="size-5"><rect x="2.5" y="2.5" width="19" height="19" rx="6" fill="#19c04a" /><circle cx="12" cy="12" r="4.5" fill="none" stroke="#fff" strokeWidth="2.2" /></svg>,
  <svg key="e" viewBox="0 0 24 24" className="size-5"><path d="M12 3l9 17H3z" fill="#1d4ed8" /><path d="M12 10l3.5 6.5h-7z" fill="#fff" /></svg>,
]

export function OrbitIllustration() {
  return (
    <div className="relative mx-auto aspect-[2/1] w-full max-w-[36rem] overflow-hidden" aria-hidden>
      <div className="absolute inset-x-0 top-[14%] aspect-square rounded-full bg-[radial-gradient(circle,#f4f4f5_0%,#f4f4f5_55%,#fafafa_56%,#fafafa_100%)]" />
      <div className="absolute inset-x-[12%] top-[34%] aspect-square rounded-full bg-[#f1f1f2]" />
      <div className="orbit-spin absolute inset-x-[3%] top-[8%] aspect-square">
        {[...orbitMarks, ...orbitMarks].map((m, i) => {
          const a = (i / (orbitMarks.length * 2)) * Math.PI * 2
          return (
            <span key={i} className="absolute grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white shadow-[0_6px_16px_-8px_rgba(0,0,0,0.3)] [&_svg]:size-6" style={{ left: 50 + 50 * Math.cos(a) + '%', top: 50 + 50 * Math.sin(a) + '%' }}>
              <span className="orbit-unspin grid place-items-center">{m}</span>
            </span>
          )
        })}
      </div>
      <span className="absolute left-1/2 top-[34%] grid size-[4.4rem] -translate-x-1/2 place-items-center rounded-full bg-ink font-head text-xl font-medium text-white">+20</span>
      <span className="absolute bottom-0 left-1/2 grid size-28 -translate-x-1/2 translate-y-[18%] place-items-center rounded-full bg-white shadow-[0_18px_40px_-14px_rgba(0,0,0,0.3)]">
        <svg viewBox="0 0 40 40" className="size-14 text-brand"><g fill="currentColor">{[0, 45, 90, 135, 180, 225, 270, 315].map((r) => (<rect key={r} x="18" y="2" width="4" height="13" rx="2" transform={'rotate(' + r + ' 20 20)'} />))}<circle cx="20" cy="20" r="3" /></g></svg>
      </span>
    </div>
  )
}

export function GoalIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-[26rem] py-6" aria-hidden>
      <div className="mx-auto w-4/5 rotate-[-8deg] rounded-3xl border border-line bg-white p-5 shadow-xl">
        <p className="text-sm text-muted">Goal: new card terminal</p>
        <div className="mt-1 flex items-center justify-between"><p className="text-3xl">{dollars('$4,550.00')}</p>
          <svg viewBox="0 0 40 40" className="size-12 -rotate-90"><circle cx="20" cy="20" r="16" fill="none" stroke="#eee" strokeWidth="5" /><circle cx="20" cy="20" r="16" fill="none" stroke="#9244d6" strokeWidth="5" strokeLinecap="round" strokeDasharray="100" strokeDashoffset="34" /></svg></div>
        <p className="mt-1 text-xs text-muted">66% saved</p>
      </div>
      <div className="mx-auto mt-4 grid w-3/5 grid-cols-2 gap-3">{['coins', 'cash'].map((k) => (<span key={k} className="grid h-14 place-items-center rounded-2xl bg-ink text-white"><Icon name="banknote" className="size-6" /></span>))}</div>
    </div>
  )
}

export function AtmIllustration() {
  return (
    <div className="mx-auto w-52" aria-hidden>
      <div className="rounded-t-[1.6rem] bg-ink p-4 shadow-xl">
        <div className="rounded-xl bg-gradient-to-b from-[#26324a] to-[#141a28] p-3 text-white"><p className="text-xs text-white/60">Withdraw cash</p><p className="mt-1 text-2xl">{dollars('$100')}</p></div>
        <div className="mt-3 grid grid-cols-3 gap-1.5">{Array.from({ length: 6 }).map((_, i) => (<span key={i} className="h-5 rounded-md bg-white/10" />))}</div>
        <div className="mx-auto mt-3 h-2.5 w-28 rounded-full bg-accent" />
        <div className="mt-3 h-9 rounded-lg bg-white/5 ring-1 ring-white/15" />
      </div>
      <div className="h-8 rounded-b-xl bg-ink/90" />
    </div>
  )
}

export function LedgerIllustration() {
  const rows = [['Sales, card', '+ $3,240.00'], ['Sales, cash', '+ $812.50'], ['Supplier', '- $1,120.00'], ['Payroll', '- $1,860.00']]
  return (
    <div className="glass mx-auto w-full max-w-[26rem] p-4" aria-hidden>
      <div className="rounded-3xl bg-white p-4 text-sm">
        <div className="mb-2 flex items-center justify-between"><p className="font-semibold">This month</p><span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">Reconciled</span></div>
        {rows.map(([a, b]) => (<div key={a} className="flex items-center justify-between border-t border-line py-2.5"><span>{a}</span><span className={b.startsWith('+') ? 'font-medium text-emerald-700' : 'font-medium'}>{b}</span></div>))}
      </div>
    </div>
  )
}

export function DevicesIllustration() {
  return (
    <div className="mx-auto flex items-end justify-center gap-4" aria-hidden>
      <div className="h-28 w-16 rounded-2xl bg-ink p-1.5"><div className="h-12 rounded-lg bg-[#26324a]" /><div className="mt-2 grid grid-cols-3 gap-1">{Array.from({ length: 9 }).map((_, i) => (<span key={i} className="h-2 rounded-sm bg-white/15" />))}</div></div>
      <div className="h-36 w-24 rounded-2xl bg-ink p-2"><div className="h-16 rounded-lg bg-[#26324a]" /><div className="mt-3 h-3 w-10 rounded-full bg-accent" /></div>
      <div className="h-24 w-28 rounded-2xl bg-ink p-2"><div className="h-12 rounded-lg bg-[#26324a]" /><div className="mt-2 h-2 rounded-full bg-white/20" /></div>
    </div>
  )
}

export const illustrations = {
  phone: PhoneIllustration, terminal: TerminalIllustration, dashboard: DashboardIllustration, checkout: CheckoutIllustration, qr: QrIllustration,
  orbit: OrbitIllustration, goal: GoalIllustration, atm: AtmIllustration, ledger: LedgerIllustration, devices: DevicesIllustration,
} as const
export type PresetName = keyof typeof illustrations
