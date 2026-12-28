import { Icon } from './Icon'

/**
 * Inside of every .btn with an arrow. The label and the arrow are drawn twice on purpose: on hover the first
 * copy slides out and the second slides in (see .btn in globals.css). With one copy the arrow just disappears.
 */
export function ButtonFace({ label, chipClassName = '', iconClassName = 'size-4' }: { label: string; chipClassName?: string; iconClassName?: string }) {
  return (
    <>
      <span className="btn-label"><span>{label}</span><span aria-hidden>{label}</span></span>
      <span className={('chip ' + chipClassName).trim()} aria-hidden>
        <Icon name="arrow-right" className={iconClassName} strokeWidth={2} />
        <Icon name="arrow-right" className={iconClassName} strokeWidth={2} />
      </span>
    </>
  )
}
