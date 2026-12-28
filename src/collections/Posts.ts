import type { CollectionConfig } from 'payload'
import { isAuthed, publishedOrAuthed } from '@/access'
import { slugField } from '@/fields'
import { revalidateCollection } from '@/hooks/revalidate'

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Article', plural: 'Articles' },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'category', 'publishedAt', '_status'] },
  access: { read: publishedOrAuthed, create: isAuthed, update: isAuthed, delete: isAuthed },
  versions: { drafts: true },
  hooks: { afterChange: [revalidateCollection] },
  defaultSort: '-publishedAt',
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField('title'),
    { name: 'excerpt', type: 'textarea', required: true, maxLength: 280 },
    { name: 'category', type: 'relationship', relationTo: 'post-categories', required: true },
    { name: 'readTime', type: 'number', defaultValue: 5, admin: { position: 'sidebar', description: 'Minutes' } },
    { type: 'row', fields: [{ name: 'authorName', type: 'text' }, { name: 'authorRole', type: 'text' }] },
    { name: 'authorAvatar', type: 'upload', relationTo: 'media' },
    { name: 'publishedAt', type: 'date', required: true, admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly' } } },
    { name: 'content', type: 'richText', required: true },
    { name: 'heroImage', type: 'upload', relationTo: 'media' },
    { name: 'metaTitle', type: 'text', admin: { position: 'sidebar' } },
    { name: 'metaDescription', type: 'textarea', admin: { position: 'sidebar' } },
  ],
}
