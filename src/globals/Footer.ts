import type { Field, GlobalConfig } from 'payload'
import { isAuthed } from '@/access'
import { linkField } from '@/fields'
import { revalidateGlobal } from '@/hooks/revalidate'

export const Footer: GlobalConfig = {
  slug: 'footer',
  admin: { description: 'Everything in the footer.' },
  access: { read: () => true, update: isAuthed },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    { name: 'logo', type: 'upload', relationTo: 'media', label: 'Footer logo', admin: { description: 'Optional. A white or light version for the black footer. Leave empty to use the logo from Header.' } },
    {
      name: 'columns',
      type: 'array',
      labels: { singular: 'Column', plural: 'Link columns' },
      fields: [{ name: 'heading', type: 'text', required: true }, { name: 'links', type: 'array', fields: [linkField('link')] }],
    },
    {
      name: 'contact',
      type: 'group',
      fields: [
        { name: 'heading', type: 'text', defaultValue: 'Contacts' },
        { name: 'showPhone', type: 'checkbox', defaultValue: true },
        { name: 'showEmail', type: 'checkbox', defaultValue: true },
        { name: 'showAddress', type: 'checkbox', defaultValue: false },
      ],
    },
    {
      name: 'newsletter',
      type: 'group',
      fields: [
        { name: 'enabled', type: 'checkbox', defaultValue: true },
        { name: 'heading', type: 'text', defaultValue: 'Subscribe' },
        { name: 'text', type: 'textarea', defaultValue: 'Join our newsletter for updates.' },
        { name: 'form', type: 'relationship', relationTo: 'forms', admin: { description: 'A form with one email field.' } },
        { name: 'note', type: 'text', defaultValue: 'By subscribing, you agree to our Privacy Policy and consent to receive updates.' },
      ],
    },
    {
      name: 'social',
      type: 'array',
      fields: [
        { name: 'platform', type: 'select', required: true, options: ['facebook', 'instagram', 'linkedin', 'x', 'youtube'].map((v) => ({ label: v, value: v })) },
        { ...linkField('link', { label: false }), label: 'Link' } as Field,
        { name: 'label', type: 'text', required: true, admin: { description: 'Accessible name, e.g. Follow us on Instagram.' } },
      ],
    },
    { name: 'legalLinks', type: 'array', fields: [linkField('link')] },
    { name: 'copyright', type: 'text', defaultValue: '© {year} Counterline. All rights reserved.', admin: { description: '{year} becomes the current year.' } },
    { name: 'disclaimer', type: 'textarea', admin: { description: 'Registrations, processor and bank disclosures. Add after legal review.' } },
  ],
}
