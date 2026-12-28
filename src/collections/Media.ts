import type { CollectionConfig } from 'payload'
import { isAuthed } from '@/access'

export const Media: CollectionConfig = {
  slug: 'media',
  access: { read: () => true, create: isAuthed, update: isAuthed, delete: isAuthed },
  upload: {
    staticDir: 'media',
    mimeTypes: ['image/*'],
    imageSizes: [
      { name: 'card', width: 640 },
      { name: 'wide', width: 1600 },
    ],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      admin: { description: 'Describe what the picture shows, for people who cannot see it.' },
    },
  ],
}
