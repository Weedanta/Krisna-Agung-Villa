import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, ArrowUpRightIcon } from "lucide-react";
import { InlineImage, Reveal, ScaleImage, ScrubText, SplitHeading } from "@/components/motion";
import { QuickSearch } from "@/components/site/quick-search";
import { FaqAccordion } from "@/components/site/faq-accordion";
import { HeroMedia } from "@/components/home/hero-media";
import { FeaturedStack } from "@/components/home/featured-stack";
import { AreaAccordion, type AreaSlice } from "@/components/home/area-accordion";
import { TestimonialCarousel } from "@/components/home/testimonial-carousel";
import { getAreas, getFeaturedProperties, getGlobalFaqs, getPublicProperties, getSettings, getTestimonials } from "@/lib/data";
import { photo, PHOTOS } from "@/lib/seed";
import { whatsappLink } from "@/lib/whatsapp";

const STATEMENT =
  "We sell villas and land in North Bali, and we tell you the difficult parts first. Every listing says who can own it and for how long, which documents exist, how many minutes it is to the beach and the airport, and what you will pay on top of the price.";

const BUYING = [
  {
    title: "A call first",
    text: "Twenty minutes on budget, how you will use the villa and which ownership route suits that. You leave with a shortlist and a cost estimate.",
  },
  {
    title: "Viewings, on site or by video",
    text: "We walk the property with you in North Bali, or on a live video call in your time zone, and show you the road, the neighbours and the papers.",
  },
  {
    title: "Checks before any deposit",
    text: "Your notary checks the certificate at the land office, the zoning and the building permit. Nothing is paid until that is done.",
  },
  {
    title: "Signing and handover",
    text: "Deeds are signed before the notary, in person or by power of attorney from abroad. Then keys, utilities and staff are handed over.",
  },
];

export default async function HomePage() {
  const [settings, featured, areas, faqs, all, testimonials] = await Promise.all([
    getSettings(),
    getFeaturedProperties(4),
    getAreas(),
    getGlobalFaqs(),
    getPublicProperties(),
    getTestimonials(),
  ]);

  const published = all.filter((p) => p.status === "published");
  const homeFaqs = faqs.filter((f) => f.showOnHome).slice(0, 5);
  const headline = `${settings.hero.headline} ${settings.hero.emphasis}`.trim();
  const askWa = whatsappLink(settings.whatsapp, "Hi, I have a question about buying or renting in North Bali.");
  const slices: AreaSlice[] = areas.map((a) => ({
    slug: a.slug,
    name: a.name,
    description: a.description,
    coverUrl: a.coverUrl,
    toBeachMinutes: a.toBeachMinutes,
    toAirportMinutes: a.toAirportMinutes,
    listings: published.filter((p) => p.areaId === a.slug).length,
  }));

  return (
    <>
      {/* Hero (Q1): cinematic centre, quick search on the bottom edge */}
      <section className="relative isolate flex min-h-[100svh] flex-col overflow-clip bg-surface-dark text-background">
        <HeroMedia src={settings.hero.imageUrl} alt="Private pool and garden at golden hour in North Bali" />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(85%_70%_at_50%_45%,rgb(22_20_18/0.62)_0%,rgb(22_20_18/0.38)_60%,rgb(22_20_18/0.2)_100%),radial-gradient(120%_55%_at_50%_100%,rgb(22_20_18/0.75)_0%,transparent_70%)]"
        />

        <div className="container-page flex flex-1 flex-col items-center justify-center pt-36 pb-14 text-center md:pt-40">
          <SplitHeading as="h1" trigger="load" className="mx-auto w-full max-w-6xl text-display text-balance">
            {headline}
          </SplitHeading>
          <Reveal delay={0.45} y={20} className="mx-auto mt-7 flex max-w-2xl flex-col items-center">
            <p className="text-lead text-pretty text-background/85">{settings.hero.subheadline}</p>
            <div className="mt-10 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                href="/properties"
                className="group inline-flex h-14 items-center justify-center gap-2 rounded-full bg-background px-8 text-base font-medium text-foreground transition-colors hover:bg-card"
              >
                Browse properties
                <ArrowRightIcon className="size-4 transition-transform duration-500 ease-(--ease-expo) group-hover:translate-x-1" />
              </Link>
              <Link
                href="/contact?intent=viewing"
                className="inline-flex h-14 items-center justify-center rounded-full border border-background/45 px-8 text-base font-medium text-background transition-colors hover:bg-background/10"
              >
                Book a viewing
              </Link>
            </div>
            <p className="mt-6 text-sm text-background/70">
              {settings.responsePromise}, {settings.serviceHours}
            </p>
          </Reveal>
        </div>

        <div className="container-page pb-5 md:pb-8">
          <Reveal delay={0.7} y={24} className="mx-auto max-w-5xl">
            <QuickSearch areas={areas} />
          </Reveal>
        </div>
      </section>

      {/* How we work (Q4, Q12, Q13): one statement, then the facts behind it */}
      <section className="section-y">
        <div className="container-page grid gap-y-16 lg:grid-cols-12">
          <ScrubText text={STATEMENT} className="text-h2 text-pretty lg:col-span-10 lg:col-start-2" />

          <div className="grid gap-x-10 gap-y-12 border-t border-border pt-10 sm:grid-cols-[1.3fr_1fr] lg:col-span-8 lg:col-start-5">
            <Reveal>
              <p className="text-display tabular-nums">{settings.foundedYear}</p>
              <p className="mt-4 max-w-md text-body text-muted-foreground">
                The year we started. Since then we have helped buyers from Europe, Australia and across Indonesia find homes here. We live
                here, we know the notaries, and we would rather lose a sale than see you buy the wrong property.
              </p>
              <Link href="/about" className="mt-5 inline-flex items-center gap-2 text-sm font-medium link-draw">
                Who we are <ArrowUpRightIcon className="size-4" />
              </Link>
            </Reveal>
            <Reveal delay={0.12} className="sm:self-end">
              <p className="text-h3">{settings.responsePromise}</p>
              <p className="mt-3 text-body text-muted-foreground">
                {settings.serviceHours}. Ask about a listing, a document or a time for a viewing.
              </p>
              <a
                href={askWa}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 text-sm font-medium link-draw"
              >
                Message us on WhatsApp <ArrowUpRightIcon className="size-4" />
              </a>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Featured (Q1, Q2): stacked editorial cards */}
      {featured.length > 0 && (
        <section className="pb-20 lg:pb-32">
          <div className="container-page">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
              <SplitHeading className="text-h1 text-balance lg:col-span-8">Villas we would happily show you this week</SplitHeading>
              <Reveal className="lg:col-span-4 lg:pb-2">
                <p className="text-body text-muted-foreground">
                  Each one has its documents, drive times and a cost estimate on its own page.
                </p>
                <Link href="/properties" className="mt-4 inline-flex items-center gap-2 text-sm font-medium link-draw">
                  All {published.length} properties <ArrowRightIcon className="size-4" />
                </Link>
              </Reveal>
            </div>
            <div className="mt-12 md:mt-16">
              <FeaturedStack properties={featured} areas={areas} />
            </div>
          </div>
        </section>
      )}

      {/* Areas (Q5): horizontal accordion on basalt */}
      <section className="grain section-y bg-surface-dark text-background">
        <div className="relative z-[2] container-page">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <SplitHeading className="text-h2 text-balance lg:col-span-7">Sea in Lovina, rice fields in Seririt, cool air in Munduk</SplitHeading>
            <Reveal className="lg:col-span-4 lg:col-start-9 lg:pb-1">
              <p className="text-body text-background/75">
                Each area shows the usual drive to the beach and to Ngurah Rai airport, and how many listings we have there now.
              </p>
            </Reveal>
          </div>
          <div className="mt-12 md:mt-16">
            <AreaAccordion areas={slices} />
          </div>
        </div>
      </section>

      {/* How buying works (Q3, Q10): asymmetric, no numbered steps */}
      <section className="section-y overflow-x-clip">
        <div className="container-page">
          <Reveal>
            <h2 className="max-w-6xl text-h1 text-balance">
              Foreigners can hold a villa here
              <InlineImage src={photo(PHOTOS.templeLake, 400)} />
              through a lease or a company
            </h2>
          </Reveal>

          <div className="mt-14 grid gap-12 md:mt-20 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-5">
              <ScaleImage className="-mx-5 aspect-[4/5] md:-mx-10 lg:mr-0 lg:ml-[calc(-2.5rem-max(0px,(100vw-88rem)/2))] lg:aspect-auto lg:h-full lg:min-h-[36rem]">
                <Image src={photo(PHOTOS.jungleBalcony, 1400)} alt="Veranda looking over the hills of North Bali" fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
              </ScaleImage>
            </div>

            <div className="lg:col-span-6 lg:col-start-7">
              <Reveal>
                <p className="text-lead text-pretty">
                  Freehold title (SHM) is only for Indonesian citizens. Foreign buyers take a long lease, usually 20 to 30 years with an option
                  to extend, or buy through a PT PMA company. We tell you which route fits before you look at a single villa.
                </p>
              </Reveal>

              <Reveal as="dl" stagger={0.08} className="mt-12 border-t border-border">
                {BUYING.map((b) => (
                  <div key={b.title} className="grid gap-2 border-b border-border py-6 sm:grid-cols-[13rem_1fr] sm:gap-8">
                    <dt className="text-base font-medium">{b.title}</dt>
                    <dd className="text-body text-muted-foreground">{b.text}</dd>
                  </div>
                ))}
              </Reveal>

              <Reveal className="mt-12 flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-h2 tabular-nums">4 to 8 weeks</p>
                  <p className="mt-2 text-sm text-muted-foreground">Usual time from the first call to the keys.</p>
                </div>
                <div className="flex flex-col gap-4 sm:items-end">
                  <Link
                    href="/how-to-buy"
                    className="group inline-flex h-14 items-center justify-center gap-2 rounded-full bg-primary px-8 text-base font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
                  >
                    Read the buying guide
                    <ArrowRightIcon className="size-4 transition-transform duration-500 ease-(--ease-expo) group-hover:translate-x-1" />
                  </Link>
                  <Link href="/how-to-buy#costs" className="text-sm font-medium link-draw">
                    What it costs on top of the price
                  </Link>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials (Q12) */}
      {testimonials.length > 0 && (
        <section className="section-y bg-secondary">
          <div className="container-page">
            <SplitHeading className="max-w-3xl text-h2 text-balance">What buyers told us afterwards</SplitHeading>
            <div className="mt-14 md:mt-20">
              <TestimonialCarousel testimonials={testimonials} />
            </div>
          </div>
        </section>
      )}

      {/* Top FAQs (Q14), with the response promise (Q13) */}
      {homeFaqs.length > 0 && (
        <section className="section-y-tight lg:pb-32">
          <div className="container-page grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <SplitHeading className="text-h2 text-balance">What buyers ask us most</SplitHeading>
              <Reveal className="mt-6">
                <p className="max-w-sm text-body text-muted-foreground">
                  Not answered here? Ask us directly and a person from the team will reply.
                </p>
                <div className="mt-6 flex flex-col items-start gap-3">
                  <Link href="/faq" className="inline-flex items-center gap-2 text-sm font-medium link-draw">
                    All questions and answers <ArrowRightIcon className="size-4" />
                  </Link>
                  <a href={askWa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-medium link-draw">
                    Ask on WhatsApp <ArrowUpRightIcon className="size-4" />
                  </a>
                </div>
              </Reveal>
            </div>
            <Reveal className="lg:col-span-7 lg:col-start-6">
              <FaqAccordion faqs={homeFaqs} defaultOpen={homeFaqs[0]?.id} />
            </Reveal>
          </div>
        </section>
      )}
    </>
  );
}
