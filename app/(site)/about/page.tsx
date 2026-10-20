import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { InlineImage, Reveal, ScaleImage, ScrubText, SplitHeading } from "@/components/motion";
import { getAreas, getSettings } from "@/lib/data";
import { photo, PHOTOS } from "@/lib/seed";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "About Us",
  description: "A small, local team in Lovina helping families and investors find villas and land in North Bali since 2014.",
  alternates: { canonical: "/about" },
};

// Placeholder team: replace names, roles and portraits with the real team (PRD Q12: faces build trust).
const TEAM = [
  { name: "Krisna Agung", role: "Founder and buyer advisor", languages: "English, Bahasa Indonesia", photo: PHOTOS.jungleBalcony },
  { name: "Made Sari", role: "Legal and documents", languages: "English, Bahasa Indonesia", photo: PHOTOS.stoneBathroom },
  { name: "Ketut Wira", role: "Viewings and after-care", languages: "English, Dutch, Bahasa Indonesia", photo: PHOTOS.timberLodgePool },
];

// Layout per portrait: one large, two smaller set lower, so the row reads as a composition.
const TEAM_LAYOUT = [
  { item: "md:col-span-5", frame: "aspect-[4/5]" },
  { item: "md:col-span-3 md:col-start-7 md:mt-40", frame: "aspect-[3/4]" },
  { item: "md:col-span-3 md:mt-16", frame: "aspect-[3/4]" },
];

export default async function AboutPage() {
  const [settings, areas] = await Promise.all([getSettings(), getAreas()]);
  const years = 2026 - settings.foundedYear;
  const areaList = new Intl.ListFormat("en-GB", { type: "conjunction" }).format(areas.map((a) => a.name));

  return (
    <>
      <PageHero
        title="Local people, honest answers"
        intro={`For ${years} years we've helped families and investors from Europe, Australia and across Indonesia find homes in North Bali.`}
        imageUrl={photo(PHOTOS.oceanDeck, 2000)}
        imageAlt="Terrace with sea view in Lovina"
      />

      {/* Story */}
      <section className="section-y">
        <div className="container-page">
          <Reveal>
            <h2 className="max-w-6xl text-h1 text-balance">
              We started in Lovina{" "}
              <InlineImage src={photo(PHOTOS.oceanSunset, 400)} />{" "}
              in {settings.foundedYear} because buyers kept getting vague answers
            </h2>
          </Reveal>
          <Reveal stagger={0.1} className="mt-14 grid gap-8 md:mt-20 md:grid-cols-12 md:gap-8">
            <p className="text-body text-muted-foreground md:col-span-4 md:col-start-5">
              {settings.companyName} began in Lovina in {settings.foundedYear}, helping friends of friends find a quiet place by the sea. Most of them
              asked the same things: can I actually own this? Are the papers real? What will it cost in the end?
            </p>
            <p className="text-body text-muted-foreground md:col-span-4">
              Those questions shaped how we work. We show ownership, legal status, drive times and costs on every listing, and we would rather lose a
              sale than see someone buy the wrong property.
            </p>
          </Reveal>
        </div>
      </section>

      {/* One large photograph */}
      <section aria-label="North Bali highlands" className="container-page">
        <ScaleImage className="aspect-[4/5] rounded-3xl sm:aspect-[16/10] lg:aspect-[21/9]">
          <Image src={photo(PHOTOS.templeMountains, 2400)} alt="Lake and mountains in the North Bali highlands" fill sizes="(min-width: 1408px) 1328px, 100vw" className="object-cover" />
        </ScaleImage>
        <p className="mt-4 text-sm text-muted-foreground">The highlands above the coast, under an hour from Lovina.</p>
      </section>

      {/* Promise statement */}
      <section className="section-y">
        <div className="container-page">
          <h2 className="sr-only">Our promise</h2>
          <ScrubText
            className="max-w-5xl text-h2 text-balance"
            text="We would rather lose a sale than see someone buy the wrong property. That is why the hard facts come first, and why a notary checks the papers before anyone pays a deposit."
          />
        </div>
      </section>

      {/* Commitments: three, deliberately unequal */}
      <section className="section-y bg-secondary">
        <div className="container-page">
          <SplitHeading as="h2" className="max-w-3xl text-h2 text-balance">
            Three things we won&apos;t compromise on
          </SplitHeading>

          <Reveal stagger={0.1} className="mt-14 grid gap-4 md:mt-20 lg:grid-cols-12">
            <article className="flex min-h-[22rem] flex-col justify-between gap-12 rounded-3xl bg-card p-8 md:p-12 lg:col-span-7 lg:row-span-2 lg:min-h-[36rem]">
              <h3 className="max-w-md text-h1">The hard answers first</h3>
              <p className="max-w-lg text-lead text-muted-foreground">
                Ownership route, legal status and total costs are on every listing, before you fall in love with the view.
              </p>
            </article>

            <article className="rounded-3xl bg-surface-dark p-8 text-background md:p-10 lg:col-span-5">
              <p aria-hidden="true" className="text-display">
                0%
              </p>
              <h3 className="mt-8 text-h3">No fee for buyers</h3>
              <p className="mt-3 max-w-sm text-body text-background/70">
                Our commission comes from the seller. You&apos;ll never be asked for an agency fee on a purchase.
              </p>
            </article>

            <article className="relative isolate flex min-h-[18rem] flex-col justify-end overflow-hidden rounded-3xl p-8 text-background md:p-10 lg:col-span-5">
              <Image src={photo(PHOTOS.stoneBathroom, 1000)} alt="" fill sizes="(min-width: 1024px) 36vw, 100vw" className="-z-10 object-cover" />
              <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-[radial-gradient(120%_100%_at_0%_100%,rgb(22_20_18/0.9),rgb(22_20_18/0.45)_65%,rgb(22_20_18/0.15))]"
              />
              <h3 className="text-h3">Independent checks, always</h3>
              <p className="mt-3 max-w-sm text-body text-background/80">
                We insist a notary verifies every certificate and permit before any deposit is paid, even when it slows a sale down.
              </p>
            </article>
          </Reveal>
        </div>
      </section>

      {/* Team */}
      <section className="section-y">
        <div className="container-page">
          <div className="grid gap-6 md:grid-cols-12 md:items-end">
            <SplitHeading as="h2" className="text-h2 md:col-span-7">
              Who you&apos;ll talk to
            </SplitHeading>
            <p className="max-w-sm text-lead text-muted-foreground md:col-span-4 md:col-start-9">
              The same three people from the first call to the handover.
            </p>
          </div>
          <ul className="mt-14 grid gap-12 sm:grid-cols-2 md:mt-20 md:grid-cols-12 md:gap-8">
            {TEAM.map((m, i) => (
              <li key={m.name} className={cn(TEAM_LAYOUT[i]?.item, i === 0 && "sm:col-span-2")}>
                <Reveal y={40}>
                  <div className={cn("relative overflow-hidden rounded-2xl bg-secondary", TEAM_LAYOUT[i]?.frame ?? "aspect-[3/4]")}>
                    <Image src={photo(m.photo, 1000)} alt={`Portrait placeholder for ${m.name}`} fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
                  </div>
                  <h3 className="mt-5 text-h3">{m.name}</h3>
                  <p className="mt-1 text-sm text-foreground/80">{m.role}</p>
                  <p className="mt-1 text-sm text-muted-foreground">Speaks {m.languages}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Registration and areas */}
      <section className="border-t border-border bg-card">
        <div className="container-page grid gap-12 py-16 md:py-20 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <h2 className="text-h2 text-balance">We work in {areaList}.</h2>
          </div>
          <dl className="grid gap-6 text-[0.9375rem] lg:col-span-5 lg:col-start-8">
            <div className="grid gap-1 border-t border-border pt-4 sm:grid-cols-3 sm:gap-6">
              <dt className="text-label">Registered business</dt>
              <dd className="sm:col-span-2">
                {settings.companyName}
                <span className="block text-muted-foreground">NIB {settings.nib}</span>
              </dd>
            </div>
            <div className="grid gap-1 border-t border-border pt-4 sm:grid-cols-3 sm:gap-6">
              <dt className="text-label">Founded</dt>
              <dd className="sm:col-span-2">{settings.foundedYear} in Lovina</dd>
            </div>
            <div className="grid gap-1 border-t border-border pt-4 sm:grid-cols-3 sm:gap-6">
              <dt className="text-label">Office</dt>
              <dd className="sm:col-span-2">
                {settings.address}
                <Link href="/contact" className="link-draw mt-2 flex w-fit items-center gap-1.5 font-medium text-accent">
                  Visit or call us <ArrowRightIcon className="size-4" aria-hidden="true" />
                </Link>
              </dd>
            </div>
          </dl>
        </div>
      </section>
    </>
  );
}
