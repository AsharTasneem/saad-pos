# Counterline website

Next.js 16.5.3 (App Router) + Payload CMS 3.97 + Tailwind 4. Payload runs inside the same Next.js app.
"Counterline" is a working name. Change it under **Site settings** and **Header** in the admin.

## Run it

```bash
pnpm install
pnpm payload run scripts/seed.ts   # draft content for every page (safe to re-run; it resets seeded pages)
pnpm dev                           # http://localhost:3000, admin at /admin
```

The first visit to `/admin` asks you to create the first admin account.
With no `DATABASE_URL`, development uses a local SQLite file (`content.db`). In production set
`DATABASE_URL` to a Postgres connection string and `PAYLOAD_SECRET` to a long random string. See `.env.example`.

## How the CMS drives the site

- **Pages** (`/admin/collections/pages`): every page is a document with a **layout** made of blocks. Drag blocks to reorder them; the website follows that order. `slug: home` is the front page.
- **`src/components/componentGeneration.tsx`** maps each block type to its React component and renders the layout in order.
- **Blocks available:** hero (large or page header), feature tiles, stats, text and picture, icon cards, story paragraph, logo grid, dotted map, device list, pricing, testimonials, latest articles, FAQ, call to action, text, form, contact details.
- **Blocks** live in `src/blocks/`. To add one: define it in `src/blocks/config.ts`, build the component, register it in `componentGeneration.tsx`.
- **Header** and **Footer** globals: logo, every menu item (up to three levels), buttons, announcement bar, footer columns, contact, newsletter, social links, legal links and copyright. Every label is editable.
- **Forms**: build any form in the Forms collection (fields, labels, error messages, success text). Submissions land in **Leads**.
- **Redirects**: old address to new address. Applied by `src/proxy.ts` (the Next.js 16 replacement for `middleware.ts`).
- **Pictures:** the hero, the text-and-picture panels, the menu card, blog posts, testimonials and the story paragraph all have an upload field. Until real photos are uploaded, built-in illustrations and gradients stand in.
- Built-in illustrations stand in for pictures. Pick "Upload" in any block's picture field to use a real image from the media library.
- **Live preview**: open a page in the admin and use the Live Preview tab. Set `NEXT_PUBLIC_SITE_URL` to the address the site runs on.

## Production checklist

- Create and commit Payload migrations (`pnpm payload migrate:create`) before the first deploy. Development pushes schema changes automatically; production does not.
- Add a Payload storage adapter (S3, R2 or Vercel Blob) for uploaded images. Local disk is lost on most hosts.
- Set `RESEND_API_KEY`, `EMAIL_FROM` and `LEADS_NOTIFY_TO` so form submissions are emailed.
- Forms have a honeypot, a minimum-time check and a small in-memory rate limit. On serverless hosting add Cloudflare Turnstile or a shared rate limiter.
- Replace the placeholder phone, email and social links, and the draft legal pages after legal review.
- Payload 3.97 asks for Node 22.23.5 or newer on the 22 line.

## Content that needs the owner

Everything seeded is a draft written for review.
- Statistics (72K, 45K+, 99%, 500+, 275+) were taken from the reference merchant site. Replace them with your own real numbers.
- Testimonials stay hidden until a real customer quote is entered and **Verified** is ticked.
- Device specs stay hidden until **Specs verified** is ticked.
- ATM terms: state the real surcharge share and who supplies cash.

## Checks (development only)

```bash
pnpm build && pnpm start -p 3100
pnpm test:e2e          # overflow at 3 widths, axe, forms, 404, proxy, mobile menu (72 tests)
pnpm typecheck
```
