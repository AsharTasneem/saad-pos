import type { CollectionConfig } from 'payload'
import { isAuthed } from '@/access'
import { slugField } from '@/fields'

export const PostCategories: CollectionConfig = {
  slug: 'post-categories',
  labels: { singular: 'Article category', plural: 'Article categories' },
  admin: { useAsTitle: 'name' },
  access: { read: () => true, create: isAuthed, update: isAuthed, delete: isAuthed },
  fields: [{ name: 'name', type: 'text', required: true }, slugField()],
}
