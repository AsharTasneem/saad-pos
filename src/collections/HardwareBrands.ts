import type { CollectionConfig } from 'payload'
import { isAuthed } from '@/access'
import { slugField } from '@/fields'
import { revalidateCollection } from '@/hooks/revalidate'

export const HardwareBrands: CollectionConfig = {
  slug: 'hardware-brands',
  labels: { singular: 'Hardware brand', plural: 'Hardware brands' },
  admin: { useAsTitle: 'name' },
  access: { read: () => true, create: isAuthed, update: isAuthed, delete: isAuthed },
  hooks: { afterChange: [revalidateCollection] },
  defaultSort: 'order',
  fields: [
    { name: 'name', type: 'text', required: true },
    slugField(),
    { name: 'order', type: 'number', defaultValue: 100, admin: { position: 'sidebar' } },
    { name: 'summary', type: 'textarea', required: true },
    { name: 'page', type: 'relationship', relationTo: 'pages', admin: { description: 'The page that lists this brand. Device pages link back to it.' } },
    {
      name: 'authorized',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Tick only if you are an authorized seller of this brand.' },
    },
  ],
}
