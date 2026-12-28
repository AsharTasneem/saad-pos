import type { CollectionConfig } from 'payload'
import { isAuthed } from '@/access'
import { revalidateCollection } from '@/hooks/revalidate'

export const Forms: CollectionConfig = {
  slug: 'forms',
  labels: { singular: 'Form', plural: 'Forms' },
  admin: { useAsTitle: 'title', description: 'Every form on the website. Fields, labels and messages are editable here.' },
  access: { read: () => true, create: isAuthed, update: isAuthed, delete: isAuthed },
  hooks: { afterChange: [revalidateCollection] },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'fields',
      type: 'array',
      required: true,
      minRows: 1,
      labels: { singular: 'Field', plural: 'Fields' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'name', type: 'text', required: true, admin: { description: 'Short id, e.g. name, email, phone.' } },
            { name: 'label', type: 'text', required: true },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'type', type: 'select', required: true, defaultValue: 'text',
              options: [
                { label: 'Text', value: 'text' }, { label: 'Email', value: 'email' }, { label: 'Phone', value: 'tel' },
                { label: 'Long text', value: 'textarea' }, { label: 'Dropdown', value: 'select' }, { label: 'Choice buttons', value: 'radio' }, { label: 'Checkbox', value: 'checkbox' },
              ],
            },
            { name: 'width', type: 'select', defaultValue: 'full', options: [{ label: 'Full width', value: 'full' }, { label: 'Half width', value: 'half' }] },
            { name: 'required', type: 'checkbox', defaultValue: false },
          ],
        },
        { name: 'placeholder', type: 'text' },
        {
          name: 'options',
          type: 'array',
          admin: { condition: (_, s) => s?.type === 'select' || s?.type === 'radio' },
          fields: [{ name: 'label', type: 'text', required: true }, { name: 'value', type: 'text', required: true }],
        },
      ],
    },
    { name: 'submitLabel', type: 'text', required: true, defaultValue: 'Send' },
    {
      type: 'row',
      fields: [
        { name: 'successTitle', type: 'text', required: true, defaultValue: 'Thank you.' },
        { name: 'successMessage', type: 'textarea', required: true, defaultValue: 'We received your request and will get back to you soon.' },
      ],
    },
    {
      name: 'messages',
      type: 'group',
      admin: { description: 'Text shown when something is wrong.' },
      fields: [
        { name: 'required', type: 'text', required: true, defaultValue: 'This field is required.' },
        { name: 'invalidEmail', type: 'text', required: true, defaultValue: 'Enter a valid email address.' },
        { name: 'invalidPhone', type: 'text', required: true, defaultValue: 'Enter a valid phone number.' },
        { name: 'failed', type: 'text', required: true, defaultValue: 'We could not send this. Please try again or call us.' },
        { name: 'tooMany', type: 'text', required: true, defaultValue: 'Too many attempts. Please try again later.' },
      ],
    },
    { name: 'notifyEmail', type: 'email', admin: { description: 'Overrides the default notification address for this form.' } },
  ],
}
