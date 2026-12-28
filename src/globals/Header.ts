import type { GlobalConfig } from 'payload'
import { isAuthed } from '@/access'
import { iconField, linkField, withCondition } from '@/fields'
import { revalidateGlobal } from '@/hooks/revalidate'

export const Header: GlobalConfig = {
  slug: 'header',
  admin: { description: 'Logo, menu, buttons and the announcement bar.' },
  access: { read: () => true, update: isAuthed },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    { type: 'row', fields: [{ name: 'logoText', type: 'text', required: true, defaultValue: 'Counterline' }, { name: 'logo', type: 'upload', relationTo: 'media', admin: { description: 'Optional. Replaces the built-in mark.' } }] },
    { name: 'menuLabel', type: 'text', required: true, defaultValue: 'Menu' },
    { name: 'closeLabel', type: 'text', required: true, defaultValue: 'Close' },
    {
      name: 'announcement',
      type: 'group',
      fields: [
        { name: 'enabled', type: 'checkbox', defaultValue: false },
        { name: 'text', type: 'text', admin: { condition: (_, s) => Boolean(s?.enabled) } },
        withCondition(linkField('link'), (s) => Boolean(s?.enabled)),
      ],
    },
    {
      name: 'navItems',
      type: 'array',
      labels: { singular: 'Menu item', plural: 'Menu items' },
      admin: { description: 'Drag to reorder. Add sub-items for a dropdown.' },
      fields: [
        linkField('link'),
        iconField('icon'),
        {
          name: 'children',
          type: 'array',
          labels: { singular: 'Sub-item', plural: 'Sub-items' },
          fields: [
            linkField('link'),
            { name: 'subItems', type: 'array', labels: { singular: 'Third-level item', plural: 'Third-level items' }, fields: [linkField('link')] },
          ],
        },
      ],
    },
    {
      name: 'promo',
      type: 'group',
      label: 'Menu picture card',
      admin: { description: 'The card shown beside the links when the menu is open.' },
      fields: [
        { name: 'enabled', type: 'checkbox', defaultValue: true },
        { name: 'heading', type: 'text', defaultValue: 'Flexible solutions for your business.' },
        { name: 'image', type: 'upload', relationTo: 'media' },
        withCondition(linkField('link', { label: false }), (s) => Boolean(s?.enabled)),
      ],
    },
    { name: 'cta', type: 'group', label: 'Header button', fields: [{ name: 'enabled', type: 'checkbox', defaultValue: true }, withCondition(linkField('link', { appearance: true }), (s) => Boolean(s?.enabled))] },
  ],
}
