import type { Block, Field } from 'payload'
import { linkField } from '@/fields'
import { Cta, Faq, FormBlock, IconCards, LogoGrid, RichText, Split, Stats, Testimonials, TextReveal } from './config'

/**
 * Sections of a device page. They hold only shared headings and links; the device's own text, photo and specs
 * come from the Devices collection. A section with nothing to show for a device hides itself on that page.
 */
const heading = (defaultValue: string): Field => ({ name: 'heading', type: 'text', defaultValue, admin: { description: 'You can write {device}, {brand} or {page}. Leave empty to hide the heading.' } })

export const DeviceHero: Block = {
  slug: 'deviceHero',
  labels: { singular: 'Device: top', plural: 'Device: top' },
  fields: [{ ...linkField('button', { appearance: true, label: false }), label: 'Button' } as Field, { name: 'buttonLabel', type: 'text', defaultValue: 'Book Free Demo', admin: { description: 'Leave empty to hide the button.' } }],
}
export const DeviceIntro: Block = { slug: 'deviceIntro', labels: { singular: 'Device: introduction', plural: 'Device: introduction' }, fields: [] }
export const DeviceNumbers: Block = { slug: 'deviceNumbers', labels: { singular: 'Device: big numbers', plural: 'Device: big numbers' }, fields: [heading('The {device} in numbers')] }
export const DeviceFeatures: Block = { slug: 'deviceFeatures', labels: { singular: 'Device: features', plural: 'Device: features' }, fields: [heading('What the {device} does')] }
export const DeviceSpecs: Block = { slug: 'deviceSpecs', labels: { singular: 'Device: specs', plural: 'Device: specs' }, fields: [heading('Specs')] }
export const DeviceFit: Block = { slug: 'deviceFit', labels: { singular: 'Device: good fit for', plural: 'Device: good fit for' }, fields: [heading('A good fit for')] }
export const DeviceRelated: Block = {
  slug: 'deviceRelated',
  labels: { singular: 'Device: related devices', plural: 'Device: related devices' },
  fields: [heading('Related devices'), { name: 'linkLabel', type: 'text', label: 'Link to the brand page', defaultValue: 'See all {page}', admin: { description: '{page} becomes the name of the brand page. Leave empty to hide the link.' } }],
}

/** What an editor can place on the shared device page layout: the device sections, plus general blocks that suit it. */
export const devicePageBlocks: Block[] = [DeviceHero, DeviceIntro, DeviceNumbers, DeviceFeatures, DeviceSpecs, DeviceFit, DeviceRelated, Cta, Faq, Testimonials, Stats, Split, IconCards, TextReveal, LogoGrid, RichText, FormBlock]
