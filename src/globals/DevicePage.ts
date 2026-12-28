import type { GlobalConfig } from 'payload'
import { isAuthed } from '@/access'
import { devicePageBlocks } from '@/blocks/deviceConfig'
import { revalidateGlobal } from '@/hooks/revalidate'

/** One layout shared by every device page. What is different per device lives on the device itself. */
export const DevicePage: GlobalConfig = {
  slug: 'device-page',
  label: 'Device pages',
  admin: { description: 'One layout for all device pages. Each device fills it with its own text, photo and specs from Devices.' },
  access: { read: () => true, update: isAuthed },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      name: 'layout',
      type: 'blocks',
      label: 'Sections',
      blocks: devicePageBlocks,
      admin: { description: 'Drag the blocks to reorder them. Every device page follows this order. In any text, {device}, {brand} and {page} become the device, its brand and its brand page.' },
    },
    { name: 'cardLabel', type: 'text', label: 'Device cards: link to the page', defaultValue: 'See details' },
  ],
}
