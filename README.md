# Counterline website

Next.js website with Payload CMS and a Postgres database.

## You need

- Node.js 22 (latest version)
- pnpm
- Docker Desktop

## First-time setup

1. Install the packages:

   ```bash
   pnpm install
   ```

2. Create the database, with your own password:

   ```bash
   docker run -d --name saadpos-db -p 5434:5432 -e POSTGRES_USER=saadpos -e POSTGRES_PASSWORD=YOUR_PASSWORD -e POSTGRES_DB=saadpos -v saadpos-data:/var/lib/postgresql/data postgres:17
   ```

3. Copy `.env.example` to `.env` and fill in:

   ```
   DATABASE_URL=postgresql://saadpos:YOUR_PASSWORD@localhost:5434/saadpos
   PAYLOAD_SECRET=a-long-random-text
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```

4. Add the content. It is not in Git, so ask for the database export and the `media` folder. Put `media` in the project folder, then import the export:

   ```bash
   docker cp saadpos-export.dump saadpos-db:/tmp/saadpos.dump
   docker exec saadpos-db pg_restore --no-owner -U saadpos -d saadpos /tmp/saadpos.dump
   ```

## Run it

Start `saadpos-db` in Docker Desktop, then:

```bash
pnpm dev
```

- Website: http://localhost:3000
- Admin: http://localhost:3000/admin

## Production build

```bash
pnpm build
pnpm start
```
