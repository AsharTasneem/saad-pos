/**
 * Copies the website content from the local SQLite file (content.db) into the Postgres database in DATABASE_URL.
 *
 *   node scripts/copy-content-to-postgres.mjs            local Postgres only
 *   node scripts/copy-content-to-postgres.mjs --remote   allow a Postgres that is not on this computer
 *
 * The Postgres tables must already exist (run the site once, or run the migrations) and hold no content yet.
 * content.db is opened read-only. Everything happens in one transaction: it is all copied and checked, or nothing is saved.
 * IDs and version history are kept. Not copied: admin users, form submissions (leads) and Payload's internal tables.
 * Uploaded files in /media are not touched; only their records are copied.
 */
import { createRequire } from 'node:module'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { DatabaseSync } from 'node:sqlite'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)
const pg = createRequire(require.resolve('@payloadcms/db-postgres'))('pg')

const stop = (msg) => { console.error('Stopped, nothing was copied: ' + msg); process.exit(1) }

if (!process.env.DATABASE_URL && existsSync(path.join(root, '.env'))) process.loadEnvFile(path.join(root, '.env'))
const url = process.env.DATABASE_URL ?? ''
if (!url.startsWith('postgres')) stop('DATABASE_URL is not a Postgres address.')
const host = new URL(url).hostname
if (!['localhost', '127.0.0.1', '[::1]'].includes(host) && !process.argv.includes('--remote')) stop('the database is not on this computer. Add --remote if that is intended.')
const source = path.join(root, 'content.db')
if (!existsSync(source)) stop('content.db was not found.')

const SKIP = (t) => /^(users|leads)(_|$)/.test(t) || t.startsWith('payload_') || t.startsWith('sqlite_') || t === 'site_settings_device_types'
/** Fields removed from the CMS that content.db still has. */
const REMOVED = {
  devices: ['kind', 'specs_verified'], _devices_v: ['version_kind', 'version_specs_verified'], // now links to device_types, see below
  testimonials: ['title', 'verified'],
  footer_social: ['url'],
  header_nav_items_children: ['description'],
  pages_blocks_blog_list: ['empty_label'], _pages_v_blocks_blog_list: ['empty_label'],
  pages_blocks_tile_grid_items: ['href'], _pages_v_blocks_tile_grid_items: ['href'],
  pages_blocks_icon_cards_items: ['href'], _pages_v_blocks_icon_cards_items: ['href'],
  pages_blocks_logo_grid_items: ['href'], _pages_v_blocks_logo_grid_items: ['href'],
}
/** Device types were a fixed list when content.db was made; they are documents now. [old value, name, drawing] */
const DEVICE_TYPES = [
  ['countertop', 'Countertop terminal', 'terminal'],
  ['wireless', 'Wireless / handheld', 'phone'],
  ['station', 'Full POS station', 'terminal'],
  ['kiosk', 'Self-order kiosk', 'terminal'],
  ['kitchen', 'Kitchen display', 'terminal'],
  ['reader', 'Mobile card reader', 'devices'],
  ['retail', 'Retail / fuel system', 'terminal'],
  ['peripheral', 'Peripheral', 'devices'],
]
const q = (name) => '"' + name.replaceAll('"', '""') + '"'

const lite = new DatabaseSync(source, { readOnly: true })
const tables = lite.prepare("select name from sqlite_master where type = 'table'").all().map((r) => r.name).filter((t) => !SKIP(t))

const client = new pg.Client({ connectionString: url })
await client.connect()

/** SQLite stores booleans as 0/1, and dates and JSON as text. */
const toPg = (v, type) => {
  if (v === null || v === undefined) return null
  if (type === 'boolean') return Boolean(v)
  if (type === 'jsonb') return typeof v === 'string' ? v : JSON.stringify(v)
  if (type.startsWith('timestamp')) return new Date(v)
  return v
}
const sorted = (v) => (Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v)
/** One comparable form for a value from either database. */
const plain = (v, type) => {
  if (v === null || v === undefined) return null
  if (type === 'boolean') return Boolean(v)
  if (type === 'jsonb') return JSON.stringify(sorted(typeof v === 'string' ? JSON.parse(v) : v))
  if (type.startsWith('timestamp')) return new Date(v).getTime()
  if (type === 'numeric' || type === 'integer') return Number(v)
  return String(v)
}

try {
  await client.query('begin')

  const types = {}
  for (const r of (await client.query("select table_name t, column_name c, data_type d from information_schema.columns where table_schema = 'public'")).rows) (types[r.t] ??= {})[r.c] = r.d
  const columns = {}
  for (const t of tables) {
    if (!types[t]) throw new Error('table ' + t + ' does not exist in Postgres')
    columns[t] = lite.prepare('pragma table_info(' + q(t) + ')').all().map((c) => c.name).filter((c) => !REMOVED[t]?.includes(c))
    const missing = columns[t].filter((c) => !types[t][c])
    if (missing.length) throw new Error(t + ' has no column ' + missing.join(', ') + ' in Postgres')
    if ((await client.query('select 1 from ' + q(t) + ' limit 1')).rowCount) throw new Error('Postgres already has content (table ' + t + ')')
  }

  // Parents before children, so every link points at a row that already exists.
  const parents = Object.fromEntries(tables.map((t) => [t, new Set()]))
  for (const r of (await client.query("select conrelid::regclass::text a, confrelid::regclass::text b from pg_constraint where contype = 'f' and connamespace = 'public'::regnamespace")).rows) {
    const a = r.a.replaceAll('"', ''), b = r.b.replaceAll('"', '')
    if (parents[a] && parents[b] && a !== b) parents[a].add(b)
  }
  const order = []
  while (order.length < tables.length) {
    const next = tables.filter((t) => !order.includes(t) && [...parents[t]].every((p) => order.includes(p)))
    if (!next.length) throw new Error('tables link to each other in a circle')
    order.push(...next)
  }

  let total = 0
  for (const t of order) {
    const cols = columns[t]
    const rows = lite.prepare('select * from ' + q(t)).all()
    const size = Math.max(1, Math.floor(20000 / cols.length))
    for (let i = 0; i < rows.length; i += size) {
      const values = []
      const groups = rows.slice(i, i + size).map((row) => '(' + cols.map((c) => { values.push(toPg(row[c], types[t][c])); return '$' + values.length }).join(',') + ')')
      await client.query('insert into ' + q(t) + ' (' + cols.map(q).join(',') + ') values ' + groups.join(','), values)
    }

    // Read everything back and compare it value by value.
    const line = (row) => JSON.stringify(cols.map((c) => plain(row[c], types[t][c])))
    const want = rows.map(line).sort()
    const got = (await client.query('select * from ' + q(t))).rows.map(line).sort()
    if (want.length !== got.length || want.some((w, i) => w !== got[i])) throw new Error(t + ' does not match after copying')

    // New rows must get ids after the copied ones.
    if (cols.includes('id')) {
      const seq = (await client.query('select pg_get_serial_sequence($1, $2) s', ['public.' + q(t), 'id'])).rows[0].s
      if (seq && rows.length) await client.query('select setval($1::regclass, (select max(id) from ' + q(t) + '))', [seq])
    }
    total += rows.length
    if (rows.length && !/_blocks_|_rels$|^_/.test(t)) console.log(String(rows.length).padStart(5) + '  ' + t)
  }

  // Turn the old fixed device types into documents, keeping any name changed in Site settings, and link the devices to them.
  if ((await client.query('select 1 from device_types limit 1')).rowCount) throw new Error('Postgres already has device types')
  const names = Object.fromEntries(lite.prepare('select kind, label from site_settings_device_types').all().map((r) => [r.kind, r.label]))
  const typeIds = {}
  for (const [kind, name, drawing] of DEVICE_TYPES) typeIds[kind] = (await client.query('insert into device_types (name, drawing) values ($1, $2) returning id', [names[kind] ?? name, drawing])).rows[0].id
  for (const [t, from, to] of [['devices', 'kind', 'kind_id'], ['_devices_v', 'version_kind', 'version_kind_id']]) {
    for (const r of lite.prepare('select id, ' + from + ' k from ' + t + ' where ' + from + ' is not null').all()) {
      if (!typeIds[r.k]) throw new Error('unknown device type ' + r.k)
      await client.query('update ' + t + ' set ' + to + ' = $1 where id = $2', [typeIds[r.k], r.id])
    }
  }
  console.log(String(DEVICE_TYPES.length).padStart(5) + '  device_types')

  await client.query('commit')
  console.log('Done: ' + total + ' rows in ' + tables.length + ' tables copied and checked.')
} catch (e) {
  await client.query('rollback').catch(() => {})
  await client.end()
  stop(e.message)
}
await client.end()
lite.close()
