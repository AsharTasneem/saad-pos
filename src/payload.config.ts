import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildConfig } from 'payload'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { resendAdapter } from '@payloadcms/email-resend'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { HardwareBrands } from './collections/HardwareBrands'
import { Devices } from './collections/Devices'
import { DeviceTypes } from './collections/DeviceTypes'
import { PostCategories } from './collections/PostCategories'
import { Posts } from './collections/Posts'
import { Pages } from './collections/Pages'
import { Forms } from './collections/Forms'
import { Redirects } from './collections/Redirects'
import { Testimonials } from './collections/Testimonials'
import { Leads } from './collections/Leads'
import { SiteSettings } from './globals/SiteSettings'
import { Header } from './globals/Header'
import { Footer } from './globals/Footer'
import { DevicePage } from './globals/DevicePage'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const isProd = process.env.NODE_ENV === 'production'

const secret = process.env.PAYLOAD_SECRET || (isProd ? '' : 'development-only-secret-change-me')
if (!secret) throw new Error('PAYLOAD_SECRET is required in production')

const databaseUrl = process.env.DATABASE_URL ?? ''
const db = databaseUrl.startsWith('postgres')
  ? postgresAdapter({ pool: { connectionString: databaseUrl } })
  : sqliteAdapter({ client: { url: databaseUrl || 'file:./content.db' } })

export default buildConfig({
  secret,
  db,
  serverURL: process.env.NEXT_PUBLIC_SITE_URL,
  editor: lexicalEditor(),
  sharp,
  admin: {
    user: Users.slug,
    meta: { titleSuffix: ' · Site admin' },
    importMap: { baseDir: path.resolve(dirname) },
  },
  collections: [Pages, Posts, PostCategories, Forms, Leads, Devices, DeviceTypes, HardwareBrands, Testimonials, Media, Redirects, Users],
  globals: [SiteSettings, Header, Footer, DevicePage],
  email: process.env.RESEND_API_KEY
    ? resendAdapter({
        defaultFromAddress: process.env.EMAIL_FROM || 'onboarding@resend.dev',
        defaultFromName: 'Website',
        apiKey: process.env.RESEND_API_KEY,
      })
    : undefined,
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
})
