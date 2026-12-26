<div align="center">

# Lovina Sky Villas & Residence

**The marketing website and admin panel for a planned 2.51-hectare villa estate in Lovina, North Bali.**

[**Visit the live site: lovinasky.com**](https://www.lovinasky.com)

![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Auth_·_Postgres_·_Storage-3FCF8E?logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?logo=vercel&logoColor=white)

<img src=".github/assets/home.jpg" alt="Lovina Sky home page: the estate entrance at sunset with the headline Your home. Your holiday. Your investment." width="100%">

</div>

## About

Lovina Sky is a villa development by PT Krisna Agung. The site presents five villa types (Altura A, Altura B,
Ravisha, Vespera and Aruna), explains the location and the buying process, and hands every inquiry to the
sales team on WhatsApp with the message already written.

The sales team manages the content through a private admin panel, without touching code.

<img src=".github/assets/properties.jpg" alt="Villa listing page showing the Altura A cluster" width="100%">

## Features

**For buyers**

- Villa collection with a detail page for each of the five types
- Detail pages built around buyer questions: ownership, location, extra costs, floor plans
- Photo gallery with a fullscreen, swipeable lightbox
- Inquiry form that opens WhatsApp with a pre-filled message
- Scroll animations with GSAP and Lenis

**For the sales team**

- Admin panel for villas, FAQs and site settings
- Drag-and-drop photo ordering, with images resized in the browser before upload
- A completeness score that shows what a listing still needs

**Under the hood**

- Cached server rendering with Next.js Cache Components
- Structured data, sitemap, canonical URLs and share images for search and social
- Campaign (UTM) details carried into the WhatsApp message
- Security headers, server-side validation with Zod, and row-level security on the database

## Tech stack

| Layer | Tools |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4, shadcn/ui, Radix UI |
| Motion | GSAP, Lenis |
| Backend | Supabase (Postgres, Auth, Storage) |
| Validation and tests | Zod, Vitest |
| Hosting | Vercel |

## Getting started

You need Node.js 22 or newer.

```bash
git clone https://github.com/Weedanta/Krisna-Agung-Villa.git
cd Krisna-Agung-Villa
npm install
npm run dev
```

Open <http://localhost:3000>. No keys are needed: without a database the site runs on the sample content in
`lib/seed.ts`, and `/admin` opens in a read-only demo mode (development only).

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |
| `npm test` | Run the unit tests |
| `npm run lint` | Run ESLint |

## Configuration

Put your own values in `.env.local`. Git ignores this file, so keys never reach the repository.

| Variable | Needed for |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical links, sitemap and share images in production |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Live content and admin sign-in |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only database access. Never expose it to the browser |
| `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_META_PIXEL_ID` | Analytics (optional) |
| `GOOGLE_SITE_VERIFICATION` | Google Search Console (optional) |

The database schema and access policies are kept private and are not part of this repository.

## Project structure

```text
app/(home)/        Home page
app/(site)/        Villas, how to buy, about, contact and legal pages
app/admin/         Sign-in and admin panel
components/site/   Public interface
components/admin/  Admin interface
components/motion/ Scroll and text animations
components/ui/     shadcn/ui components
lib/               Data access, validation, SEO and helpers, with unit tests
public/            Images and icons
```

## Copyright

© 2026 PT Krisna Agung. All rights reserved.

The code is public for viewing only and has no open-source license. The Lovina Sky name, logo, photographs,
renders and floor plans may not be reused without written permission.
