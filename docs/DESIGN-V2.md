# Design v2 brief (redesign + motion)

The client said v1 felt "too AI". v2 is a modern, quiet, editorial site for villas in North
Bali: big light type, real photography doing the work, few colours, deliberate asymmetry and
motion that feels physical. Every page must still answer the buyer questions from PRD §5.

## Selected system (seeded selection from the request, keep it)

- Hero: **Cinematic Center** (home): full-bleed photo with a dark radial wash, centred
  headline over 2 lines max (`max-w-6xl`), exactly two clear CTAs underneath.
- Type: **Geist** only (`font-sans`; Geist Mono for small numerals if useful). Display sizes are
  weight 300 with tight tracking. Utilities in `app/globals.css`: `text-display`, `text-h1`,
  `text-h2`, `text-h3`, `text-lead`, `text-body`, `text-label`, `text-price`.
- Components: **Inline typography images** (`<InlineImage>` pill photo inside a headline),
  **Testimonial carousel** (home), **Horizontal accordion** (vertical slices that widen on hover,
  e.g. areas on home).
- Motion: **Scrubbing text reveal** (`<ScrubText>`) and **Card stacking** (`<StackCards>`), plus
  the general primitives below.

## Palette (tokens already in globals.css)

bone `background` #F3EFE8, paper `card` #FBF9F5, sand `secondary` #E8E2D8, ink `foreground`
#1A1714, stone `muted-foreground` #6F6559, line `border` #DDD5C8, laterite `accent` #9A4528
(small marks, links, focus only), olive `success` #4F5A3C, basalt `surface-dark` #161412.
Primary buttons are ink with paper text. Light buttons on dark photos: paper with ink text.

## Motion primitives (`components/motion`)

- `<SplitHeading as="h2" trigger="scroll|load">` line-by-line masked rise. Use for most headings.
- `<Reveal stagger={0.08}>` fade + lift on enter (stagger animates direct children).
- `<ScrubText text="..." />` words brighten while scrolling. One per page at most, for a key
  statement paragraph.
- `<ScaleImage className="aspect-[4/5]">{<Image fill .../>}</ScaleImage>` grows 0.86 to 1,
  slow inner parallax, dims on exit.
- `<StackCards top={96}>` children become sticky cards that stack while scrolling (md+).
- `<InlineImage src alt="" />` pill photo inside a line of large type.
- Hover physics on clickable images: `overflow-hidden` wrapper + `group-hover:scale-[1.04]
  transition-transform duration-700 ease-(--ease-expo)`.
- GSAP is imported only from `@/lib/gsap` (`gsap, ScrollTrigger, SplitText, useGSAP, MOTION_OK`).
  Wrap effects in `gsap.matchMedia().add(MOTION_OK, ...)` so reduced motion gets a static page.
- Lenis smooth scroll is global (root layout). Do not add another scroll library.

## Banned (these read as AI-generated)

- Eyebrow labels: small uppercase / tracked text above a heading ("PROPERTIES", "Our promise",
  "Q · Can I own this?"). The old `Eyebrow` component and `text-eyebrow` utility are deleted.
- Em dashes (—) anywhere in visible copy. Also avoid en dashes in prose; use "to" or a hyphen
  in ranges ("IDR 15 to 30 m", "08:00-20:00"). Use straight quotes (' "), never curly quotes,
  and no "…" character (write "...").
- Numbered step labels ("01", "02", "Step 3") and "Section 01" style meta labels.
- Rows of identical cards with an icon on top and two sentences each; 3-up icon feature grids.
- Left-border accent cards, gradient text, indigo/violet anything, glassmorphism stacks, emoji.
- Italic serif "emphasis word" in headlines (v1 did this). No serif fonts at all now.
- Arch-shaped image masks (v1 motif). Use straight edges or a single generous radius.
- Filler whitespace: spacing must serve hierarchy. Vary section rhythm (`section-y`,
  `section-y-tight`, or custom), let some sections run edge to edge, let others be dense.
- Generic marketing phrases ("elevate", "seamless", "unlock", "discover the perfect", "nestled").
  Write plainly, specific to North Bali and the property.

## Composition guidance

- Break symmetry on purpose: 7/5 or 8/4 splits, images that bleed off one edge, text that
  starts at column 2, a big number or price set large instead of a card.
- Headlines: max 2 to 3 lines on desktop. Widen the container rather than shrinking type.
- Use real photos generously (Unsplash placeholders in `lib/seed.ts`, `photo()` + `PHOTOS`).
  Darken photos under text with a radial wash, never a flat grey overlay.
- Cards: no heavy borders; use image + text with a thin `border-border` divider where needed.
- Keep accessibility: real headings in order, alt text, focus states, 44px touch targets,
  `aria-*` on interactive custom elements.

## Shared files owned by the lead (do not edit)

`app/globals.css`, `app/layout.tsx`, `components/motion/*`, `lib/gsap.ts`, `components/site/{header,footer,logo,nav,site-chrome,section-heading,page-hero,whatsapp-float,json-ld,currency}.tsx`, `components/ui/*`, `lib/*` (except where a task says otherwise).

`SectionHeading` API: `{ title, intro?, align?, action?, as? }` (no eyebrow).
`PageHero` API: `{ title, intro?, imageUrl?, imageAlt?, children?, className? }` (no eyebrow).
