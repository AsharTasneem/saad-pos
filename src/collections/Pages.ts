import type { CollectionConfig } from 'payload'
import { isAuthed, publishedOrAuthed } from '@/access'
import { revalidateCollection } from '@/hooks/revalidate'
import { blocks } from '@/blocks/config'
import { siteUrl } from '@/lib/site'

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Page', plural: 'Pages' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'updatedAt', '_status'],
    livePreview: {
      url: ({ data }) => siteUrl + '/preview?path=' + encodeURIComponent(data?.slug === 'home' ? '/' : '/' + (data?.slug ?? '')),
    },
    preview: (doc) => siteUrl + '/preview?path=' + encodeURIComponent(doc?.slug === 'home' ? '/' : '/' + (doc?.slug ?? '')),
  },
  access: { read: publishedOrAuthed, create: isAuthed, update: isAuthed, delete: isAuthed },
  versions: { drafts: true },
  hooks: { afterChange: [revalidateCollection] },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { position: 'sidebar', description: 'The address of the page, e.g. about. Use "home" for the front page.' },
      hooks: { beforeValidate: [({ value }) => (typeof value === 'string' ? value.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/(^-|-$)/g, '') : value)] },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          description: 'Drag the blocks to reorder them. The website follows this order exactly.',
          fields: [{ name: 'layout', type: 'blocks', blocks, minRows: 0 }],
        },
        {
          label: 'SEO',
          name: 'meta',
          fields: [
            { name: 'title', type: 'text', admin: { description: 'Browser and search title. Falls back to the page title.' } },
            { name: 'description', type: 'textarea' },
            { name: 'image', type: 'upload', relationTo: 'media' },
            { name: 'noindex', type: 'checkbox', defaultValue: false },
          ],
        },
      ],
    },
  ],
}
