import type { DevicePage, Page } from '@/payload-types'

export type LayoutBlock = NonNullable<Page['layout']>[number]
export type BlockOf<T extends LayoutBlock['blockType']> = Extract<LayoutBlock, { blockType: T }>

/** Blocks of the shared device page layout. */
export type DeviceLayoutBlock = NonNullable<DevicePage['layout']>[number]
export type DeviceBlockOf<T extends DeviceLayoutBlock['blockType']> = Extract<DeviceLayoutBlock, { blockType: T }>
