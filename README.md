# Lovina Sky Villas & Residence — website

Marketing site for Lovina Sky, a planned 2.51-hectare villa estate in Lovina, North Bali, developed by
PT Krisna Agung. Content and photography follow the November 2026 brochure (`public/images/lovina-sky`).
Every inquiry is handed off to WhatsApp (+62 812-2662-1965) with a pre-filled message.

**Stack:** Next.js 16 (App Router, Cache Components) · Supabase (Postgres, Auth, Storage) · Tailwind CSS v4 · shadcn/ui

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. Without Supabase keys the site runs on the sample content in `lib/seed.ts`,
and `/admin` opens in **demo mode** (read-only, development only).

| Script | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm test` | Unit tests (currency, catalog filters, completeness score, inquiry validation, admin schemas…) |
| `npm run lint` | ESLint |
| `npm run build` | Production build |

## Marketing, SEO and sharing

| What | Where |
|---|---|
| Favicon, app icons, web manifest | `app/favicon.ico`, `app/icon.svg`, `app/apple-icon.png`, `public/icons/*`, `app/manifest.ts` |
| Share image (WhatsApp, Facebook, X, LinkedIn) | `app/opengraph-image.jpg` (1200×630); villa pages share their cover photo |
| Titles, descriptions, canonical URLs | `lib/seo.ts` (`pageMetadata`), root defaults in `app/layout.tsx` |
| Structured data (Google rich results) | `lib/structured-data.ts`: developer, sales office, website, estate, villa pages, breadcrumbs |
| Sitemap and robots | `app/sitemap.ts` (with image entries), `app/robots.ts` |
| Analytics (optional) | `components/site/analytics.tsx`: GA4 and Meta Pixel load only when their IDs are set |

Before launch, set `NEXT_PUBLIC_SITE_URL` to the live domain. Optionally set `GOOGLE_SITE_VERIFICATION`,
`NEXT_PUBLIC_GA_ID` and `NEXT_PUBLIC_META_PIXEL_ID` (see `.env.example`).

Tracked events: `whatsapp_click` (Meta: Contact) on any WhatsApp link, and `generate_lead` (Meta: Lead)
when the inquiry form opens WhatsApp. Add UTM tags to ad and QR-code links, e.g.
`https://lovinasky.com/?utm_source=instagram&utm_medium=paid&utm_campaign=ravisha-launch`; the campaign is
remembered for the visit and added to the WhatsApp message as `Ref: instagram / paid / ravisha-launch`.

## Connect Supabase

1. Create a Supabase project (region `ap-southeast-1`, Singapore).
2. Run `supabase/migrations/0001_init.sql` and `0002_lovina_sky.sql` in the SQL editor (or `supabase db push`).
   They create the tables, Row Level Security policies, the `property-images` storage bucket and the Lovina Sky
   settings. Then run `supabase/seed.sql` to load the five villa clusters and brochure photos
   (regenerate it from `lib/seed.ts` with `npm run db:seed-sql`).
3. Copy `.env.example` to `.env.local` and fill in the URL, anon key and service-role key.
4. Create the first admin: add a user in **Authentication → Users**, then run
   ```sql
   insert into public.profiles (id, full_name, role) values ('<user uuid>', 'Owner', 'owner');
   ```
5. Sign in at `/admin/login`, add areas and listings, and upload photos.

Optional: `RESEND_API_KEY` + `INQUIRY_NOTIFY_TO/FROM` for email alerts on new inquiries, and the
Cloudflare Turnstile keys for the anti-spam check on forms.

## Structure

```
app/(home)/          Home page (transparent header over the hero)
app/(site)/          Properties, detail, how-to-buy, FAQ, about, contact, journal, legal pages
app/admin/           Login and admin panel (dashboard, properties, inquiries, FAQs, settings)
app/actions/         Public server action: inquiry submission
components/site/     Public UI (cards, gallery, answer blocks, inquiry form, currency switcher…)
components/admin/    Admin UI (property form with completeness score, photo manager…)
lib/                 Domain logic, data access (cached), Supabase clients, seed content
proxy.ts             Admin session refresh + redirect (Next 16 "proxy", formerly middleware)
supabase/migrations/ Database schema and RLS
```

## Before launch

- Replace placeholder content: contact details, NIB, team, listing photos (Unsplash placeholders), hero image.
- Have the How to Buy, FAQ, privacy and terms texts reviewed by a notary / legal adviser (PRD OQ3, OQ8).
- Set `NEXT_PUBLIC_SITE_URL` to the real domain.
