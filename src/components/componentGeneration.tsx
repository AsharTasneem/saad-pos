import type { ComponentType } from 'react'
import { BlogListBlock } from '@/blocks/BlogList'
import { ContactInfoBlock } from '@/blocks/ContactInfo'
import { CtaBlock } from '@/blocks/Cta'
import { DevicesBlock } from '@/blocks/Devices'
import { DeviceFeaturesBlock, DeviceFitBlock, DeviceHeroBlock, DeviceIntroBlock, DeviceNumbersBlock, DeviceRelatedBlock, DeviceSpecsBlock } from '@/blocks/DeviceSections'
import { FaqBlock } from '@/blocks/Faq'
import { FormBlock } from '@/blocks/Form'
import { HeroBlock } from '@/blocks/Hero'
import { IconCardsBlock } from '@/blocks/IconCards'
import { LogoGridBlock } from '@/blocks/LogoGrid'
import { PricingBlock } from '@/blocks/Pricing'
import { TextRevealBlock } from '@/blocks/TextReveal'
import { WorldMapBlock } from '@/blocks/WorldMap'
import { RichTextBlock } from '@/blocks/RichText'
import { SplitBlock } from '@/blocks/Split'
import { StatsBlock } from '@/blocks/Stats'
import { TestimonialsBlock } from '@/blocks/Testimonials'
import { TileGridBlock } from '@/blocks/TileGrid'
import type { DeviceLayoutBlock, LayoutBlock } from '@/blocks/types'
import type { Device } from '@/payload-types'

/**
 * The map from a CMS block type to the component that draws it.
 * To add a block: 1) define it in src/blocks/config.ts, 2) build the component, 3) register it here.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const blockComponents: Record<(LayoutBlock | DeviceLayoutBlock)['blockType'], ComponentType<any>> = {
  hero: HeroBlock,
  tileGrid: TileGridBlock,
  stats: StatsBlock,
  split: SplitBlock,
  iconCards: IconCardsBlock,
  textReveal: TextRevealBlock,
  logoGrid: LogoGridBlock,
  worldMap: WorldMapBlock,
  pricing: PricingBlock,
  devices: DevicesBlock,
  testimonials: TestimonialsBlock,
  blogList: BlogListBlock,
  faq: FaqBlock,
  cta: CtaBlock,
  richText: RichTextBlock,
  form: FormBlock,
  contactInfo: ContactInfoBlock,
  // Device page sections, filled with the device being shown.
  deviceHero: DeviceHeroBlock,
  deviceIntro: DeviceIntroBlock,
  deviceNumbers: DeviceNumbersBlock,
  deviceFeatures: DeviceFeaturesBlock,
  deviceSpecs: DeviceSpecsBlock,
  deviceFit: DeviceFitBlock,
  deviceRelated: DeviceRelatedBlock,
}

const deviceSections = new Set<string>(['deviceHero', 'deviceIntro', 'deviceNumbers', 'deviceFeatures', 'deviceSpecs', 'deviceFit', 'deviceRelated'])

/** Draws the page layout in exactly the order the editor arranged it in the CMS. Device pages also pass the device to show. */
export function RenderBlocks({ blocks, device }: { blocks?: (LayoutBlock | DeviceLayoutBlock)[] | null; device?: Device }) {
  if (!Array.isArray(blocks) || blocks.length === 0) return null
  return (
    <>
      {blocks.map((block, i) => {
        if (!block || typeof block !== 'object' || !block.blockType) return null
        const Component = blockComponents[block.blockType]
        if (deviceSections.has(block.blockType)) return device && Component ? <Component key={block.id ?? i} {...block} device={device} /> : null
        return Component ? <Component key={block.id ?? i} {...block} /> : null
      })}
    </>
  )
}
