const fmt = (n: number) => new Intl.NumberFormat('en-US').format(n)

/**
 * Rolling-digit counter. The server renders the final number; when the card scrolls into view,
 * each digit column rolls up into place (data-motion="odo", see src/lib/motion.tsx).
 * Every column rolls at least 12 steps, so a single digit visibly spins too; columns further right travel further.
 */
export function CountUp({ value, prefix = '', suffix = '' }: { value: number; prefix?: string; suffix?: string }) {
  const text = fmt(value)
  let col = 0
  return (
    <span data-motion="odo" className="inline-flex items-center tabular-nums">
      <span className="sr-only">{prefix}{text}{suffix}</span>
      <span aria-hidden className="inline-flex items-center">
        {prefix && <span className="mr-[0.08em]">{prefix}</span>}
        {Array.from(text).map((c, i) => {
          if (!/\d/.test(c)) return <span key={i}>{c}</span>
          const d = Number(c)
          const rolls = Math.min(18, 12 + col++ * 3)
          const strip = Array.from({ length: rolls + 1 }, (_, k) => (d - rolls + k + 20) % 10)
          return (
            <span key={i} className="odo-col">
              <span className="odo-strip" style={{ ['--to' as string]: -rolls * 1.2 + 'em' }}>
                {strip.map((n, k) => <span key={k}>{n}</span>)}
              </span>
            </span>
          )
        })}
        {suffix && <span className="ml-[0.08em]">{suffix}</span>}
      </span>
    </span>
  )
}
