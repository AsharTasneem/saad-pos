import { APIError, type CollectionBeforeDeleteHook, type CollectionConfig } from 'payload'
import { isAuthed } from '@/access'
import { revalidateCollection } from '@/hooks/revalidate'

/** A type that devices still use cannot be deleted: those devices would lose their label. */
const keepWhenUsed: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const { totalDocs } = await req.payload.count({ collection: 'devices', where: { kind: { equals: id } }, req })
  if (totalDocs > 0) throw new APIError('This type is used by ' + totalDocs + (totalDocs === 1 ? ' device' : ' devices') + '. Give them another type first, then delete it.', 400, undefined, true)
}

export const DeviceTypes: CollectionConfig = {
  slug: 'device-types',
  labels: { singular: 'Device type', plural: 'Device types' },
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'drawing', 'updatedAt'], description: 'The kinds of device you sell. The name shows on device cards, next to the brand.' },
  access: { read: () => true, create: isAuthed, update: isAuthed, delete: isAuthed },
  hooks: { afterChange: [revalidateCollection], beforeDelete: [keepWhenUsed] },
  defaultSort: 'name',
  fields: [
    { name: 'name', type: 'text', required: true, unique: true, admin: { description: 'For example "Wireless / handheld".' } },
    {
      name: 'drawing',
      type: 'select',
      required: true,
      defaultValue: 'terminal',
      options: [{ label: 'Terminal', value: 'terminal' }, { label: 'Phone', value: 'phone' }, { label: 'Set of devices', value: 'devices' }],
      admin: { description: 'Shown on a device card until that device has its own picture.' },
    },
  ],
}
