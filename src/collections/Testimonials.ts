import type { CollectionConfig } from 'payload'
import { isAuthed } from '@/access'
import { revalidateCollection } from '@/hooks/revalidate'

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'role', 'updatedAt'], description: 'Real customer quotes. To show them, pick them in a page\'s Testimonials section (Row 1 / Row 2).' },
  access: { read: () => true, create: isAuthed, update: isAuthed, delete: isAuthed },
  hooks: { afterChange: [revalidateCollection] },
  fields: [
    { name: 'quote', type: 'textarea', required: true },
    { type: 'row', fields: [{ name: 'name', type: 'text', required: true }, { name: 'role', type: 'text' }] },
    { name: 'avatar', type: 'upload', relationTo: 'media' },
  ],
}
