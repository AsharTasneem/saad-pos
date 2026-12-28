import type { CollectionConfig } from 'payload'
import { isAuthed, publishedOrAuthed } from '@/access'
import { slugField } from '@/fields'
import { revalidateCollection } from '@/hooks/revalidate'
import { siteUrl } from '@/lib/site'

const previewUrl = (doc?: Record<string, unknown> | null) => siteUrl + '/preview?path=' + encodeURIComponent('/devices/' + String(doc?.slug ?? ''))

export const Devices: CollectionConfig = {
  slug: 'devices',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'brand', 'kind', 'specsVerified'],
    description: 'Every published device gets its own page at /devices/ followed by its slug.',
    livePreview: { url: ({ data }) => previewUrl(data) },
    preview: (doc) => previewUrl(doc),
  },
  access: { read: publishedOrAuthed, create: isAuthed, update: isAuthed, delete: isAuthed },
  versions: { drafts: true },
  hooks: { afterChange: [revalidateCollection] },
  defaultSort: 'order',
  fields: [
    { name: 'name', type: 'text', required: true },
    slugField(),
    { name: 'brand', type: 'relationship', relationTo: 'hardware-brands', required: true },
    { name: 'kind', type: 'relationship', relationTo: 'device-types', required: true, admin: { description: 'Add or rename kinds under Device types.' } },
    { name: 'order', type: 'number', defaultValue: 100, admin: { position: 'sidebar' } },
    { name: 'summary', type: 'textarea', required: true, admin: { description: 'One line for the device card.' } },
    { name: 'intro', type: 'textarea', label: 'Introduction', admin: { description: 'Two or three sentences at the top of the device page. The summary is used when this is empty.' } },
    {
      name: 'features',
      type: 'array',
      labels: { singular: 'Feature', plural: 'Features' },
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'text', type: 'textarea' },
      ],
    },
    {
      name: 'specsVerified',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Tick only after the specs were checked against the manufacturer sheet. The device page shows them once this is ticked.',
      },
    },
    {
      name: 'specs',
      type: 'array',
      labels: { singular: 'Spec', plural: 'Specs' },
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'value', type: 'text', required: true },
      ],
    },
    {
      name: 'highlights',
      type: 'array',
      label: 'Big numbers',
      labels: { singular: 'Number', plural: 'Numbers' },
      maxRows: 3,
      admin: { description: 'Up to 3 specs shown very large, for example "8+ hrs" and "Battery life". Shown once "Specs verified" is ticked.' },
      fields: [
        { name: 'value', type: 'text', required: true, maxLength: 10 },
        { name: 'label', type: 'text', required: true },
      ],
    },
    { name: 'bestFor', type: 'array', label: 'Good fit for', labels: { singular: 'Line', plural: 'Lines' }, admin: { description: 'Who or what this device suits.' }, fields: [{ name: 'text', type: 'text', required: true }] },
    { name: 'image', type: 'upload', relationTo: 'media' },
    {
      name: 'meta',
      type: 'group',
      label: 'SEO',
      fields: [
        { name: 'title', type: 'text', admin: { description: 'Browser and search title. Falls back to the device name.' } },
        { name: 'description', type: 'textarea', admin: { description: 'Falls back to the introduction, then the summary.' } },
        { name: 'image', type: 'upload', relationTo: 'media', admin: { description: 'Share picture. Falls back to the device picture.' } },
        { name: 'noindex', type: 'checkbox', defaultValue: false },
      ],
    },
  ],
}
