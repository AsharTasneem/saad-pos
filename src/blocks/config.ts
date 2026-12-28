import type { Block, Field } from 'payload'
import { iconField, linkField, mediaField, sectionHead, withCondition } from '@/fields'

const buttons: Field = { name: 'buttons', type: 'array', maxRows: 3, labels: { singular: 'Button', plural: 'Buttons' }, fields: [linkField('link', { appearance: true })] }
const align: Field = { name: 'align', type: 'select', defaultValue: 'center', options: [{ label: 'Centered', value: 'center' }, { label: 'Left', value: 'left' }] }

export const Hero: Block = {
  slug: 'hero',
  labels: { singular: 'Hero', plural: 'Heroes' },
  fields: [
    { name: 'variant', type: 'select', defaultValue: 'home', options: [{ label: 'Large photo-style hero (home)', value: 'home' }, { label: 'Page header (inner pages)', value: 'page' }] },
    { type: 'row', fields: [{ name: 'badge', type: 'text', admin: { description: 'Small line above the heading, e.g. a rating.' } }, { name: 'badgeInitials', type: 'text', admin: { description: 'Up to 3 letters shown as avatars, comma separated: A,B,C. Used when no avatar photos are chosen.' } }] },
    { name: 'badgeAvatars', type: 'upload', relationTo: 'media', hasMany: true, maxRows: 3, admin: { description: 'Up to 3 small round photos shown beside the badge. They replace the letters.' } },
    { name: 'heading', type: 'text', required: true },
    { name: 'text', type: 'textarea' },
    buttons,
    mediaField('media'),
    { name: 'background', type: 'upload', relationTo: 'media', admin: { description: 'Large hero: full-width background photo. Leave empty for the sky gradient.' } },
    { name: 'showMedia', type: 'checkbox', defaultValue: false, label: 'Page header: show the picture under the text' },
  ],
}

export const TileGrid: Block = {
  slug: 'tileGrid',
  labels: { singular: 'Feature tiles', plural: 'Feature tiles' },
  fields: [
    ...sectionHead.map((f) => ({ ...f, required: false }) as Field),
    { name: 'columns', type: 'select', defaultValue: '2', options: [{ label: '2 columns', value: '2' }, { label: '3 columns', value: '3' }] },
    { name: 'items', type: 'array', required: true, minRows: 1, fields: [
      mediaField('media'),
      { name: 'scene', type: 'group', label: 'Animated picture', admin: { description: 'Optional. Builds the looping animated picture from the images below. When set, it replaces the picture above.' }, fields: [
        { name: 'type', type: 'select', defaultValue: 'none', options: [
          { label: 'None (use the picture above)', value: 'none' },
          { label: 'Logos orbiting an arc', value: 'orbit' },
          { label: 'Illustration with a sliding card', value: 'slide' },
          { label: 'Phone with floating cards', value: 'phone' },
          { label: 'QR code with pills', value: 'qr' },
        ] },
        { name: 'layers', type: 'upload', relationTo: 'media', hasMany: true, admin: { condition: (_, s) => s?.type && s.type !== 'none', description: 'Order matters. Orbit: arc, then up to 5 logos. Sliding card: illustration, card. Phone: phone, top card, right card, small pill. QR: QR code, right pill. The site logo is used for the centre / left pill.' } },
        { name: 'label', type: 'text', admin: { condition: (_, s) => s?.type === 'orbit', description: 'Text in the dark circle, e.g. +20' } },
        { name: 'screen', type: 'group', label: 'Phone screen', admin: { condition: (_, s) => s?.type === 'phone', description: 'The words on the phone. Leave Heading and Date empty to show the first uploaded image (the phone) instead.' }, fields: [
          { type: 'row', fields: [
            { name: 'title', type: 'text', label: 'Heading', maxLength: 24, admin: { placeholder: 'Team activity' } },
            { name: 'date', type: 'text', label: 'Date', maxLength: 18, admin: { placeholder: 'January 2027' } },
            { name: 'period', type: 'text', label: 'Button', maxLength: 10, admin: { placeholder: 'Month' } },
          ] },
          { name: 'rows', type: 'array', label: 'Rows', maxRows: 3, labels: { singular: 'Row', plural: 'Rows' }, admin: { description: 'Up to 3. The circle shows the first letter of the name; circle colours go pink, blue, green from the top.' }, fields: [
            { type: 'row', fields: [
              { name: 'name', type: 'text', required: true, maxLength: 18 },
              { name: 'detail', type: 'text', label: 'Line under the name', maxLength: 26, admin: { placeholder: '3 members' } },
              { name: 'value', type: 'number', label: 'Percent (ring)', min: 0, max: 100 },
            ] },
          ] },
        ] },
      ] },
      { name: 'title', type: 'text', required: true }, { name: 'text', type: 'textarea' }, { ...linkField('link', { label: false }), label: 'Link (optional)', admin: { description: 'Makes the whole card a link.' } } as Field,
    ] },
  ],
}

export const Stats: Block = {
  slug: 'stats',
  labels: { singular: 'Stats', plural: 'Stats' },
  fields: [
    iconField('icon'),
    { name: 'iconImage', type: 'upload', relationTo: 'media', admin: { description: 'Optional picture for the small square above the heading. Replaces the icon.' } },
    ...sectionHead,
    { name: 'items', type: 'array', required: true, minRows: 1, maxRows: 6, fields: [
      { type: 'row', fields: [{ name: 'prefix', type: 'text' }, { name: 'value', type: 'number', required: true }, { name: 'suffix', type: 'text' }] },
      { name: 'label', type: 'text', required: true },
    ] },
    { name: 'showMedia', type: 'checkbox', defaultValue: false, label: 'Show a picture tile next to the numbers' },
    withCondition(mediaField('media'), (s) => Boolean(s?.showMedia)),
    { name: 'tone', type: 'select', defaultValue: 'gray', options: [{ label: 'Light grey band', value: 'gray' }, { label: 'White', value: 'white' }] },
  ],
}

export const Split: Block = {
  slug: 'split',
  labels: { singular: 'Text and picture', plural: 'Text and picture' },
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'text', type: 'textarea' },
    { name: 'bullets', type: 'array', fields: [{ name: 'text', type: 'text', required: true }] },
    { name: 'bulletIcon', type: 'upload', relationTo: 'media', admin: { description: 'Optional tick picture shown before each bullet.' } },
    buttons,
    mediaField('media'),
    { name: 'cards', type: 'array', labels: { singular: 'Dashboard card', plural: 'Dashboard cards' }, admin: { description: 'Optional. Small cards shown in a frosted frame over the background photo. They replace the picture above.' }, fields: [
      { type: 'row', fields: [{ name: 'label', type: 'text', required: true }, { name: 'value', type: 'text', required: true }] },
      { type: 'row', fields: [{ name: 'icon', type: 'upload', relationTo: 'media' }, { name: 'iconBackground', type: 'text', admin: { description: 'Circle colour behind the icon, e.g. #f4ebff' } }] },
    ] },
    { type: 'row', fields: [
      { name: 'mediaPosition', type: 'select', defaultValue: 'right', options: [{ label: 'Picture on the right', value: 'right' }, { label: 'Picture on the left', value: 'left' }] },
      { name: 'panelColor', type: 'select', defaultValue: 'sky', options: [{ label: 'Sky blue', value: 'sky' }, { label: 'Lime', value: 'lime' }, { label: 'Lilac', value: 'lilac' }, { label: 'Warm', value: 'warm' }] },
    ] },
    { name: 'background', type: 'upload', relationTo: 'media', admin: { description: 'Optional photo behind the picture panel. The picture above floats on top of it.' } },
  ],
}

export const IconCards: Block = {
  slug: 'iconCards',
  labels: { singular: 'Icon cards', plural: 'Icon cards' },
  fields: [
    ...sectionHead,
    { type: 'row', fields: [
      { name: 'columns', type: 'select', defaultValue: '3', options: [{ label: '2', value: '2' }, { label: '3', value: '3' }, { label: '4', value: '4' }] },
      { name: 'style', type: 'select', defaultValue: 'large', options: [{ label: 'Large, centered', value: 'large' }, { label: 'Compact, left aligned', value: 'compact' }] },
    ] },
    { name: 'items', type: 'array', required: true, minRows: 1, fields: [iconField('icon'), { name: 'iconImage', type: 'upload', relationTo: 'media', admin: { description: 'Optional picture used instead of the icon.' } }, { name: 'title', type: 'text', required: true }, { name: 'text', type: 'textarea' }, { ...linkField('link', { label: false }), label: 'Link (optional)', admin: { description: 'Makes the whole card a link.' } } as Field] },
  ],
}

export const Devices: Block = {
  slug: 'devices',
  labels: { singular: 'Device list', plural: 'Device lists' },
  fields: [
    ...sectionHead,
    { name: 'source', type: 'select', label: 'Show which devices', defaultValue: 'order', options: [
      { label: 'Display order (each device\'s Order number)', value: 'order' },
      { label: 'Newest added first', value: 'newest' },
      { label: 'Name A–Z', value: 'name' },
      { label: 'Manual selection', value: 'manual' },
    ] },
    { name: 'devices', type: 'relationship', relationTo: 'devices', hasMany: true, label: 'Devices to show', admin: { condition: (_: unknown, s: Record<string, unknown>) => s?.source === 'manual', description: 'Pick devices and drag them into order. The first one shows first.' } },
    { name: 'brand', type: 'relationship', relationTo: 'hardware-brands', admin: { condition: (_: unknown, s: Record<string, unknown>) => s?.source !== 'manual', description: 'Leave empty to show every brand.' } },
    { name: 'limit', type: 'number', defaultValue: 12, min: 1, max: 40, admin: { condition: (_: unknown, s: Record<string, unknown>) => s?.source !== 'manual' } },
    { name: 'ctaLabel', type: 'text', defaultValue: 'Ask about this device' },
    linkField('ctaLink', { label: false }),
  ],
}

export const Testimonials: Block = {
  slug: 'testimonials',
  labels: { singular: 'Testimonials', plural: 'Testimonials' },
  fields: [
    ...sectionHead,
    { name: 'source', type: 'select', label: 'Show which testimonials', defaultValue: 'manual', options: [
      { label: 'Manual selection (Row 1 / Row 2)', value: 'manual' },
      { label: 'Newest added first', value: 'newest' },
      { label: 'Oldest first', value: 'oldest' },
    ] },
    {
      name: 'row1',
      label: 'Row 1 testimonials',
      type: 'relationship',
      relationTo: 'testimonials',
      hasMany: true,
      admin: { condition: (_: unknown, s: Record<string, unknown>) => (s?.source ?? 'manual') === 'manual', description: 'Top row (drifts right). Drag to set the order; the first one shows first.' },
    },
    {
      name: 'row2',
      label: 'Row 2 testimonials',
      type: 'relationship',
      relationTo: 'testimonials',
      hasMany: true,
      admin: { condition: (_: unknown, s: Record<string, unknown>) => (s?.source ?? 'manual') === 'manual', description: 'Bottom row (drifts left). Drag to set the order. Leave empty for a single row.' },
    },
    { name: 'limit', type: 'number', label: 'How many', defaultValue: 6, min: 1, max: 12, admin: { condition: (_: unknown, s: Record<string, unknown>) => (s?.source ?? 'manual') !== 'manual', description: 'Split across two rows when there are 4 or more.' } },
  ],
}

export const BlogList: Block = {
  slug: 'blogList',
  labels: { singular: 'Latest articles', plural: 'Latest articles' },
  fields: [
    ...sectionHead,
    { name: 'source', type: 'select', label: 'Show which articles', defaultValue: 'newest', options: [
      { label: 'Newest first', value: 'newest' },
      { label: 'Oldest first', value: 'oldest' },
      { label: 'Title A–Z', value: 'title' },
      { label: 'One category (newest first)', value: 'category' },
      { label: 'Manual selection', value: 'manual' },
    ] },
    { name: 'category', type: 'relationship', relationTo: 'post-categories', admin: { condition: (_: unknown, s: Record<string, unknown>) => s?.source === 'category' } },
    { name: 'posts', type: 'relationship', relationTo: 'posts', hasMany: true, label: 'Articles to show', admin: { condition: (_: unknown, s: Record<string, unknown>) => s?.source === 'manual', description: 'Pick articles and drag them into order. The first one shows first.' } },
    { name: 'limit', type: 'number', defaultValue: 4, min: 1, max: 24, admin: { condition: (_: unknown, s: Record<string, unknown>) => s?.source !== 'manual' } },
    { name: 'style', type: 'select', defaultValue: 'simple', options: [{ label: 'Simple, staggered (home)', value: 'simple' }, { label: 'Cards with author (blog page)', value: 'cards' }] },
    { name: 'showCategories', type: 'checkbox', defaultValue: false, label: 'Show category filter' },
    { name: 'allLabel', type: 'text', defaultValue: 'All' },
    { name: 'readTimeLabel', type: 'text', defaultValue: 'min read' },
  ],
}

export const Faq: Block = {
  slug: 'faq',
  labels: { singular: 'FAQ', plural: 'FAQs' },
  fields: [...sectionHead, buttons, { name: 'items', type: 'array', required: true, minRows: 1, fields: [{ name: 'question', type: 'text', required: true }, { name: 'answer', type: 'textarea', required: true }] }],
}

export const Cta: Block = {
  slug: 'cta',
  labels: { singular: 'Call to action', plural: 'Calls to action' },
  fields: [
    ...sectionHead,
    buttons,
    { name: 'tone', type: 'select', defaultValue: 'dark', options: [{ label: 'Dark', value: 'dark' }, { label: 'Light grey', value: 'light' }] },
    { name: 'background', type: 'upload', relationTo: 'media', admin: { description: 'Optional background picture (dark tone).' } },
  ],
}

export const RichText: Block = {
  slug: 'richText',
  labels: { singular: 'Text', plural: 'Text' },
  fields: [{ name: 'heading', type: 'text' }, { name: 'content', type: 'richText', required: true }, { ...align, defaultValue: 'left' }],
}

export const FormBlock: Block = {
  slug: 'form',
  labels: { singular: 'Form', plural: 'Forms' },
  fields: [
    ...sectionHead.map((f) => ({ ...f, required: false }) as Field),
    { name: 'form', type: 'relationship', relationTo: 'forms', required: true },
    { name: 'layout', type: 'select', defaultValue: 'side', options: [{ label: 'Text beside the form', value: 'side' }, { label: 'Map beside the form', value: 'map' }] },
    { name: 'mapEmbedUrl', type: 'text', admin: { condition: (_, s) => s?.layout === 'map', description: 'Google Maps → Share → Embed a map → copy only the src address.' } },
  ],
}

export const ContactInfo: Block = {
  slug: 'contactInfo',
  labels: { singular: 'Contact details', plural: 'Contact details' },
    fields: [
    { name: 'heading', type: 'text' },
    { name: 'items', type: 'array', required: true, fields: [
      { name: 'kind', type: 'select', required: true, defaultValue: 'phone', options: [{ label: 'Phone', value: 'phone' }, { label: 'Email', value: 'email' }, { label: 'Address', value: 'address' }, { label: 'Opening hours', value: 'hours' }] },
      { name: 'label', type: 'text', required: true },
      { name: 'note', type: 'text', admin: { description: 'Small line under the value.' } },
    ] },
  ],
}

export const TextReveal: Block = {
  slug: 'textReveal',
  labels: { singular: 'Story paragraph', plural: 'Story paragraphs' },
  fields: [
    { name: 'lead', type: 'text', admin: { description: 'The first words, shown dark from the start.' } },
    { name: 'text', type: 'textarea', required: true, admin: { description: 'The rest. Words darken as the visitor scrolls.' } },
    { name: 'image', type: 'upload', relationTo: 'media' },
  ],
}

export const LogoGrid: Block = {
  slug: 'logoGrid',
  labels: { singular: 'Logo grid', plural: 'Logo grids' },
  fields: [
    ...sectionHead.map((f) => ({ ...f, required: false }) as Field),
    { name: 'style', type: 'select', defaultValue: 'tiles', options: [{ label: 'Wide tiles', value: 'tiles' }, { label: 'Small square icons', value: 'icons' }] },
    { name: 'items', type: 'array', required: true, minRows: 1, fields: [{ name: 'name', type: 'text', required: true }, { name: 'logo', type: 'upload', relationTo: 'media' }, { ...linkField('link', { label: false }), label: 'Link (optional)', admin: { description: 'Makes the whole card a link.' } } as Field] },
  ],
}

export const WorldMap: Block = {
  slug: 'worldMap',
  labels: { singular: 'Dotted map', plural: 'Dotted maps' },
  fields: [
    ...sectionHead.map((f) => ({ ...f, required: false }) as Field),
    buttons,
    { name: 'layout', type: 'select', defaultValue: 'center', options: [{ label: 'Heading above the map', value: 'center' }, { label: 'Heading beside the map', value: 'side' }] },
    { name: 'mapImage', type: 'upload', relationTo: 'media', admin: { description: 'Optional map picture. Leave empty for the built-in dotted map. Marker positions are % of this picture.' } },
    { name: 'markers', type: 'array', admin: { description: 'Dots on the map, each with a small card. Four fit well. On phones and tablets the cards are listed under the map.' }, fields: [
      { name: 'label', type: 'text', required: true },
      { name: 'value', type: 'text' },
      { type: 'row', fields: [{ name: 'x', type: 'number', required: true, min: 0, max: 100, admin: { description: 'Left, %' } }, { name: 'y', type: 'number', required: true, min: 0, max: 100, admin: { description: 'Top, %' } }] },
    ] },
  ],
}

export const Pricing: Block = {
  slug: 'pricing',
  labels: { singular: 'Pricing', plural: 'Pricing' },
  fields: [
    ...sectionHead,
    { type: 'row', fields: [{ name: 'monthlyLabel', type: 'text', defaultValue: 'Monthly' }, { name: 'annualLabel', type: 'text', defaultValue: 'Annual' }] },
    { name: 'plans', type: 'array', required: true, minRows: 1, maxRows: 4, fields: [
      { type: 'row', fields: [{ name: 'name', type: 'text', required: true }, { name: 'monthlyPrice', type: 'text', required: true }, { name: 'annualPrice', type: 'text' }] },
      { name: 'description', type: 'textarea' },
      { name: 'period', type: 'text', defaultValue: 'per month' },
      { name: 'ctaLabel', type: 'text', defaultValue: 'Get started' },
      linkField('ctaLink', { label: false }),
      { name: 'featuresHeading', type: 'text', defaultValue: 'What you get' },
      { name: 'features', type: 'array', fields: [{ name: 'text', type: 'text', required: true }] },
    ] },
  ],
}

export const blocks: Block[] = [Hero, TileGrid, Stats, Split, IconCards, TextReveal, LogoGrid, WorldMap, Devices, Pricing, Testimonials, BlogList, Faq, Cta, RichText, FormBlock, ContactInfo]
