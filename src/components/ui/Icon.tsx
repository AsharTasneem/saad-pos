import { iconMap, type IconName } from '@/lib/icons'

export function Icon({ name, className = 'size-5', strokeWidth = 1.6 }: { name?: string | null; className?: string; strokeWidth?: number }) {
  const C = name && name in iconMap ? iconMap[name as IconName] : null
  return C ? <C className={className} strokeWidth={strokeWidth} aria-hidden /> : null
}
