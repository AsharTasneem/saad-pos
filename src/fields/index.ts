import type { Field } from 'payload'
import { iconNames } from '@/lib/icons'

export const slugField = (from = 'name'): Field => ({
  name: 'slug',
  type: 'text',
  required: true,
  unique: true,
  index: true,
  admin: { position: 'sidebar', description: 'Used in the page address. Lowercase, hyphens only.' },
  hooks: {
    beforeValidate: [
      ({ value, data }) => {
        const source = (value || data?.[from] || '') as string
        return source.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
      },
    ],
  },
})

export const iconField = (name = 'icon'): Field => ({
  name,
  type: 'select',
  options: iconNames.map((v) => ({ label: v, value: v })),
})

export const appearances = [
  { label: 'Dark pill', value: 'dark' },
  { label: 'Light outline pill', value: 'light' },
  { label: 'Purple pill', value: 'accent' },
]

/** A link to one of the site's pages (Internal page) or to any other address (External URL). Label is always editable. */
export const linkField = (name = 'link', opts: { appearance?: boolean; label?: boolean } = {}): Field => ({
  name,
  type: 'group',
  fields: [
    { name: 'type', type: 'radio', defaultValue: 'custom', options: [{ label: 'Internal page', value: 'page' }, { label: 'External URL', value: 'custom' }], admin: { layout: 'horizontal' } },
    { name: 'page', type: 'relationship', relationTo: 'pages', label: 'Internal page', admin: { condition: (_, s) => s?.type === 'page', description: 'Pick the page to link to.' } },
    { name: 'url', type: 'text', label: 'External URL', admin: { condition: (_, s) => s?.type !== 'page', description: 'For example https://…, mailto:… or tel:+1…' } },
    ...(opts.label === false ? [] : [{ name: 'label', type: 'text' as const, required: true }]),
    { name: 'newTab', type: 'checkbox', defaultValue: false },
    ...(opts.appearance ? [{ name: 'appearance', type: 'select' as const, defaultValue: 'dark', options: appearances }] : []),
  ],
})

export const presets = [
  { label: 'Phone with payment', value: 'phone' },
  { label: 'POS terminal', value: 'terminal' },
  { label: 'Dashboard tiles', value: 'dashboard' },
  { label: 'Checkout form', value: 'checkout' },
  { label: 'QR code payment', value: 'qr' },
  { label: 'Integrations orbit', value: 'orbit' },
  { label: 'Savings goal', value: 'goal' },
  { label: 'ATM', value: 'atm' },
  { label: 'Ledger', value: 'ledger' },
  { label: 'Devices', value: 'devices' },
]

/** Image from the media library, or one of the built-in illustrations. */
export const mediaField = (name = 'media'): Field => ({
  name,
  type: 'group',
  fields: [
    { name: 'source', type: 'radio', defaultValue: 'preset', options: [{ label: 'Built-in illustration', value: 'preset' }, { label: 'Upload', value: 'upload' }], admin: { layout: 'horizontal' } },
    { name: 'preset', type: 'select', defaultValue: 'phone', options: presets, admin: { condition: (_, s) => s?.source !== 'upload' } },
    { name: 'image', type: 'upload', relationTo: 'media', admin: { condition: (_, s) => s?.source === 'upload' } },
  ],
})

export const sectionHead: Field[] = [
  { name: 'heading', type: 'text', required: true },
  { name: 'text', type: 'textarea' },
]

/** Show a field only when the condition holds (keeps the Field type intact). */
export const withCondition = (field: Field, when: (siblings: Record<string, unknown>) => boolean): Field =>
  ({ ...field, admin: { ...('admin' in field ? field.admin : {}), condition: (_: unknown, siblings: Record<string, unknown>) => when(siblings) } }) as Field
