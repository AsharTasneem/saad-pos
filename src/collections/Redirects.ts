import type { CollectionConfig } from 'payload'
import { isAuthed } from '@/access'

export const Redirects: CollectionConfig = {
  slug: 'redirects',
  admin: { useAsTitle: 'from', defaultColumns: ['from', 'to', 'permanent'], description: 'Send old addresses to new ones. Applied before the page loads.' },
  access: { read: () => true, create: isAuthed, update: isAuthed, delete: isAuthed },
  fields: [
    { name: 'from', type: 'text', required: true, unique: true, index: true, admin: { description: 'e.g. /old-page' } },
    { name: 'to', type: 'text', required: true, admin: { description: 'e.g. /new-page or https://…' } },
    { name: 'permanent', type: 'checkbox', defaultValue: true },
  ],
}
