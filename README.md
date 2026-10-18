# Villa Krisna Agung — website

Company-profile and listings site for villas and land in North Bali, built from [docs/PRD.md](docs/PRD.md).
Every listing answers the buyer's real questions on the page — ownership, legal documents, drive times,
total costs, rental terms — and turns confident visitors into inquiries or viewing requests.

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

## Connect Supabase

1. Create a Supabase project (region `ap-southeast-1`, Singapore).
2. Run `supabase/migrations/0001_init.sql` in the SQL editor (or `supabase db push`). It creates the tables,
   Row Level Security policies, the `property-images` storage bucket and default settings.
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
