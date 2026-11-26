# Zesto — Digital Menu

Bilingual (Arabic RTL / English) QR-code coffee menu for **Zesto**.
Built with Next.js 14 (App Router), Tailwind CSS, NextAuth, Neon Postgres and Vercel Blob.

Live: https://menu-zesto.vercel.app · Print QR: [`public/zesto-menu-qr.png`](public/zesto-menu-qr.png)

## Features

- Mobile-first public menu: purple hero band, sticky category bar with scroll-spy, and sections with
  "floating image" cards (image above the card, name, `S 15₪ - L 18₪` price line, chevron to the item page)
- Search (Arabic-tolerant), item detail pages with S/L price chips
- Arabic (RTL) / English toggle; light theme in the Zesto purple (`#4F1BC2`) and yellow (`#FFC800`)
- View-only: no cart or ordering
- Admin dashboard: categories, items (multi-image), hero banners, settings (logo, open/closed), QR code

Card images: transparent `.png`/`.webp` cut-outs float above the card as-is; photos (`.jpg`) are shown as a round crop.

## Tech stack

| Layer    | Technology                                   |
|----------|----------------------------------------------|
| Framework| Next.js 14 (App Router), TypeScript          |
| Styling  | Tailwind CSS, framer-motion, Cairo + Nunito Sans |
| Database | Neon Postgres (`@neondatabase/serverless`)   |
| Auth     | NextAuth v4 (credentials, JWT)               |
| Images   | Vercel Blob (uploads), Unsplash (starter photos)|
| QR       | qrcode.react, qrcode + sharp (print file)    |

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run seed:db              # creates tables + loads the starter Zesto menu (idempotent)
npm run dev
```

### Environment variables

| Variable               | Purpose                                                        |
|------------------------|----------------------------------------------------------------|
| `DATABASE_URL`         | Neon pooled connection string (`neonctl connection-string --project-id crimson-field-05649843 --pooled`) |
| `NEXTAUTH_SECRET`      | `openssl rand -base64 32`                                      |
| `NEXTAUTH_URL`         | Site URL (`http://localhost:3000` locally)                     |
| `NEXT_PUBLIC_SITE_URL` | Public menu URL shown/encoded by the QR code page              |
| `ADMIN_USERNAME`       | Admin login user                                               |
| `ADMIN_PASSWORD`       | Admin login password                                           |
| `BLOB_READ_WRITE_TOKEN`| Vercel Blob token (created by `vercel blob store add`)         |

Never commit `.env.local`; set the same variables in Vercel (`vercel env add`).

## Database

- Schema: [`db/schema.sql`](db/schema.sql) — `categories`, `items`, `item_images`, `settings`, `banners`.
- Starter data: [`db/zesto-menu.json`](db/zesto-menu.json) — 6 categories, 33 placeholder items (edit in the admin panel).
- Seed: `npm run seed:db` (safe to re-run; rows have deterministic ids, re-running resets seeded items).
- Public data is served by `GET /api/menu`; writes go through `/api/admin/*` and `/api/upload` (admin session required).

## Deployment (Vercel CLI)

```bash
vercel link --project menu-zesto
vercel blob store add zesto-menu-images
vercel env add DATABASE_URL production      # repeat for the other variables
vercel --prod
```

Regenerate the logo / QR assets:

```bash
node scripts/make-logo.mjs Gemini_logo.png 0.47
node scripts/make-qr.mjs https://your-domain.com public/zesto-menu-qr.png
```

## Admin panel

| Page       | URL                           |
|------------|-------------------------------|
| Login      | `/admin/login`                |
| Dashboard  | `/admin/dashboard`            |
| Categories | `/admin/dashboard/categories` |
| Items      | `/admin/dashboard/items`      |
| Banners    | `/admin/dashboard/banners`    |
| Settings   | `/admin/dashboard/settings`   |
| QR code    | `/admin/dashboard/qrcode`     |

Social links (Instagram / Snapchat) are hidden until set in `src/lib/config.ts`.
