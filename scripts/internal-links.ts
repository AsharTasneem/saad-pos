import { getPayload } from 'payload'
import { convertInternalLinks } from './lib/internal-links'

// Load Payload's packages before the config (importing the config first can stall under tsx).
for (const m of ['@payloadcms/db-sqlite', '@payloadcms/db-postgres', '@payloadcms/richtext-lexical', '@payloadcms/email-resend', 'sharp']) await import(m)
const config = (await import('../src/payload.config')).default
const payload = await getPayload({ config })
const n = await convertInternalLinks(payload)
console.log('Internal links done, ' + n + ' link(s) changed')
process.exit(0)
