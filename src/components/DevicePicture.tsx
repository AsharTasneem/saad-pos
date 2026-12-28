/* eslint-disable @next/next/no-img-element */
import { DevicesIllustration, PhoneIllustration, TerminalIllustration } from '@/components/ui/Illustrations'
import { pic } from '@/lib/media'
import type { Device } from '@/payload-types'

/** The device on a soft white panel: its own picture, or the drawing chosen on its device type until one is uploaded. */
export function DevicePicture({ device: d, className = '', imgClassName = '', priority = false }: { device: Device; className?: string; imgClassName?: string; priority?: boolean }) {
  const img = pic(d.image)
  const drawing = d.kind && typeof d.kind === 'object' ? d.kind.drawing : 'terminal'
  return (
    <div className={'grid place-items-center overflow-hidden border border-[#f0f0f0] bg-[radial-gradient(120%_90%_at_50%_0%,#ffffff_40%,#f3f1fb_100%)] shadow-[0_1px_2px_rgba(10,13,18,0.04)] ' + className}>
      {img ? (
        <img src={img.url} alt={img.alt} width={img.width ?? undefined} height={img.height ?? undefined} className={'h-auto w-auto max-w-[85%] object-contain ' + imgClassName} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} />
      ) : (
        <div className={'origin-center ' + (drawing === 'devices' ? 'scale-[0.8]' : drawing === 'phone' ? 'scale-[0.5]' : 'scale-[0.56]')}>
          {drawing === 'devices' ? <DevicesIllustration /> : drawing === 'phone' ? <PhoneIllustration /> : <TerminalIllustration />}
        </div>
      )}
    </div>
  )
}
