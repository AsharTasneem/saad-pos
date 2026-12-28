import type { GlobalConfig } from 'payload'
import { isAuthed } from '@/access'
import { revalidateGlobal } from '@/hooks/revalidate'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site settings',
  access: { read: () => true, update: isAuthed },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    { name: 'businessName', type: 'text', required: true, defaultValue: 'Counterline', admin: { description: 'Working name. Replace with your real trading name.' } },
    { name: 'tagline', type: 'text' },
    { type: 'row', fields: [{ name: 'phone', type: 'text', required: true, defaultValue: '(555) 010-0100' }, { name: 'email', type: 'email', required: true, defaultValue: 'hello@example.com' }] },
    { name: 'address', type: 'group', fields: [{ name: 'line1', type: 'text' }, { name: 'city', type: 'text' }, { name: 'region', type: 'text' }, { name: 'postalCode', type: 'text' }] },
    { name: 'hours', type: 'array', labels: { singular: 'Hours row', plural: 'Opening hours' }, fields: [{ name: 'days', type: 'text', required: true }, { name: 'times', type: 'text', required: true }] },
    { name: 'defaultDescription', type: 'textarea' },
    { name: 'defaultImage', type: 'upload', relationTo: 'media', admin: { description: 'Used when a page has no share picture.' } },
    {
      name: 'texts',
      type: 'group',
      label: 'Interface texts',
      admin: { description: 'Small texts used across the site. Leave one empty to hide it.' },
      fields: [
        { type: 'row', fields: [{ name: 'notFoundCode', type: 'text', label: 'Missing page: big number', defaultValue: '404' }, { name: 'notFoundHeading', type: 'text', label: 'Missing page: heading', defaultValue: 'This page does not exist' }] },
        { type: 'row', fields: [{ name: 'notFoundText', type: 'text', label: 'Missing page: text', defaultValue: 'It may have moved, or the address may be wrong.' }, { name: 'notFoundButton', type: 'text', label: 'Missing page: button', defaultValue: 'Back to the front page' }] },
        { type: 'row', fields: [{ name: 'allArticles', type: 'text', label: 'Article page: link to the blog (before the date)', defaultValue: 'Blog' }, { name: 'formReference', type: 'text', label: 'Form sent: reference label', defaultValue: 'Reference:' }] },
        { type: 'row', fields: [{ name: 'skipToContent', type: 'text', label: 'Keyboard link: skip to content', defaultValue: 'Skip to content' }, { name: 'exitPreview', type: 'text', label: 'Editors: exit preview button', defaultValue: 'Exit preview' }] },
        { type: 'row', fields: [{ name: 'homeLink', type: 'text', label: 'Screen readers: logo link', defaultValue: 'Home page' }, { name: 'mainNav', type: 'text', label: 'Screen readers: main menu', defaultValue: 'Main' }] },
        { type: 'row', fields: [{ name: 'filterArticles', type: 'text', label: 'Screen readers: article filter', defaultValue: 'Filter articles' }, { name: 'billingPeriod', type: 'text', label: 'Screen readers: billing switch', defaultValue: 'Billing period' }] },
        { type: 'row', fields: [{ name: 'mapTitle', type: 'text', label: 'Screen readers: map frame', defaultValue: 'Map' }, { name: 'spamTrap', type: 'text', label: 'Hidden spam field label', defaultValue: 'Leave this empty' }] },
        { type: 'row', fields: [{ name: 'submenuToggle', type: 'text', label: 'Screen readers: open sub-menu (before the item name)', defaultValue: 'Show pages for' }, { name: 'moreArticles', type: 'text', label: 'Article page: heading above other articles', defaultValue: 'More articles' }] },
      ],
    },
  ],
}
