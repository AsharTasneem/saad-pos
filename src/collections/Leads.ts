import type { CollectionConfig } from 'payload'
import { isAuthed, nobody } from '@/access'

export const Leads: CollectionConfig = {
  slug: 'leads',
  labels: { singular: 'Lead', plural: 'Leads' },
  admin: { useAsTitle: 'reference', defaultColumns: ['reference', 'form', 'name', 'status', 'createdAt'], description: 'Form submissions from the website.' },
  defaultSort: '-createdAt',
  // Visitors can never read or create leads over the public API. Submissions go through a server action that validates them first.
  access: { read: isAuthed, create: nobody, update: isAuthed, delete: isAuthed },
  fields: [
    { name: 'reference', type: 'text', unique: true, index: true, admin: { readOnly: true } },
    { name: 'form', type: 'relationship', relationTo: 'forms' },
    { name: 'status', type: 'select', required: true, defaultValue: 'new', options: [{ label: 'New', value: 'new' }, { label: 'Contacted', value: 'contacted' }, { label: 'Qualified', value: 'qualified' }, { label: 'Won', value: 'won' }, { label: 'Lost', value: 'lost' }] },
    { type: 'row', fields: [{ name: 'name', type: 'text' }, { name: 'email', type: 'text' }, { name: 'phone', type: 'text' }] },
    { name: 'answers', type: 'array', fields: [{ name: 'label', type: 'text' }, { name: 'value', type: 'textarea' }] },
    { name: 'source', type: 'group', fields: [{ name: 'path', type: 'text' }, { name: 'referrer', type: 'text' }] },
    { name: 'assignee', type: 'relationship', relationTo: 'users', admin: { position: 'sidebar' } },
    { name: 'notes', type: 'textarea', admin: { description: 'Internal. Never shown on the website.' } },
  ],
}
