import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, ArrowUpRightIcon, CheckIcon, MapPinIcon } from "lucide-react";
import { Reveal, ScaleImage, ScrubText, SplitHeading } from "@/components/motion";
import { HeroMedia } from "@/components/home/hero-media";
import { FeaturedStack } from "@/components/home/featured-stack";
import { NearbyList, nearbyFootnote } from "@/components/site/answer-blocks";
import { getAreas, getFeaturedProperties, getSettings } from "@/lib/data";
import { formatBuilding, formatLand } from "@/lib/labels";
import { CLUSTER_CHARACTER, EXPLORE_BALI, image, NEARBY } from "@/lib/seed";
import { whatsappLink } from "@/lib/whatsapp";
import { JsonLd } from "@/components/site/json-ld";
import { estateJsonLd } from "@/lib/structured-data";

// Copy below follows the LOVINA SKY Villas & Residence brochure, page by page.
const STATEMENT =
  "Built on a panoramic 2.5-hectare land in Lovina, Buleleng, Lovina Sky boasts a serenity that allows residents to enjoy life in both comfort and luxury, close to North Bali's natural environment and its sunrise-to-sunset sky views.";

const ESTATE_POINTS = [
  "Distinctive main entrance with controlled single-gate access.",
  "24-hour security and estate management.",
  "Integrated vehicle routes, pedestrian paths and green landscaping.",
  "Residential, holiday and commercial areas.",
];

const QUALITY_POINTS = [
  "Construction in accordance with approved working drawings",
  "Modern tropical palette of stone, timber, glass and natural colours",
  "Fittings and equipment matched to the selected villa specification",
  "Water, drainage, electrical, pool and wastewater systems based on the technical design",
];

export default async function HomePage() {
  const [settings, clusters, areas] = await Promise.all([getSettings(), getFeaturedProperties(5), getAreas()]);
  const headline = `${settings.hero.headline} ${settings.hero.emphasis}`.trim();
  const askWa = whatsappLink(settings.whatsapp, "Hi Lovina Sky, I'd like to receive the master plan and price list.");

  return (
    <>
      <JsonLd data={estateJsonLd(clusters)} />
      {/* Hero: cover (p. 1) */}
      <section className="relative isolate flex min-h-[100svh] flex-col overflow-clip bg-surface-dark text-background">
        <HeroMedia src={settings.hero.imageUrl} alt="The landscaped main entrance of Lovina Sky at sunset" />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(85%_70%_at_50%_45%,rgb(22_20_18/0.62)_0%,rgb(22_20_18/0.38)_60%,rgb(22_20_18/0.2)_100%),radial-gradient(120%_55%_at_50%_100%,rgb(22_20_18/0.75)_0%,transparent_70%)]"
        />

        <div className="container-page flex flex-1 flex-col items-center justify-center pt-36 pb-14 text-center md:pt-40">
          <p className="animate-rise text-sm tracking-[0.28em] text-background/80 uppercase">Lovina Sky · Villas &amp; Residence</p>
          <SplitHeading as="h1" trigger="load" delay={0.08} className="mx-auto mt-6 w-full max-w-6xl text-display text-balance">
            {headline}
          </SplitHeading>
          <div className="mx-auto mt-7 flex max-w-2xl animate-rise flex-col items-center [animation-delay:200ms]">
            <p className="text-lead text-pretty text-background/85">{settings.hero.subheadline}</p>
            <div className="mt-10 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                href="/properties"
                className="group inline-flex h-14 items-center justify-center gap-2 rounded-full bg-background px-8 text-base font-medium text-foreground transition-colors hover:bg-card"
              >
                Explore the villas
                <ArrowRightIcon className="size-4 transition-transform duration-500 ease-(--ease-expo) group-hover:translate-x-1" />
              </Link>
              <Link
                href="/contact?intent=viewing"
                className="inline-flex h-14 items-center justify-center rounded-full border border-background/45 px-8 text-base font-medium text-background transition-colors hover:bg-background/10"
              >
                Arrange a site visit
              </Link>
            </div>
            <p className="mt-6 inline-flex items-center gap-2 text-sm text-background/70">
              <MapPinIcon className="size-4" strokeWidth={1.5} aria-hidden="true" />
              Singaraja–Seririt Main Road, Lovina, Buleleng, Bali
            </p>
          </div>
        </div>
      </section>

      {/* Everyone deserves the opportunity (p. 2) */}
      <section className="section-y">
        <div className="container-page grid gap-y-10 md:gap-y-16 lg:grid-cols-12">
          <div className="lg:col-span-10 lg:col-start-2">
            <p className="text-label">Everyone deserves the opportunity of a dreamed villa and residence</p>
            <ScrubText text={STATEMENT} className="mt-4 text-lead text-pretty md:mt-6 md:text-h2" />
          </div>

          <Reveal as="dl" stagger={0.1} className="grid gap-x-10 gap-y-6 border-t border-border pt-8 sm:grid-cols-3 sm:gap-y-10 sm:pt-10 lg:col-span-10 lg:col-start-2">
            <div className="flex flex-col-reverse gap-1 sm:gap-3">
              <dt className="text-sm text-muted-foreground sm:text-body">A planned estate in Lovina, Buleleng</dt>
              <dd className="text-h2 tabular-nums sm:text-display">2.51 ha</dd>
            </div>
            <div className="flex flex-col-reverse gap-1 sm:gap-3">
              <dt className="text-sm text-muted-foreground sm:text-body">Villa clusters, from compact holiday villas to customisable residences</dt>
              <dd className="text-h2 tabular-nums sm:text-display">{clusters.length}</dd>
            </div>
            <div className="flex flex-col-reverse gap-1 sm:gap-3">
              <dt className="text-sm text-muted-foreground sm:text-body">Security and estate management behind a single gate</dt>
              <dd className="text-h2 tabular-nums sm:text-display">24 h</dd>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Our philosophy (p. 4) */}
      <section className="pb-20 lg:pb-32">
        <div className="container-page grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-8">
          <div className="lg:col-span-6">
            <ScaleImage className="aspect-[4/3] rounded-xl">
              <Image
                src={image("arunaRiceFields")}
                alt="Modern tropical villa with a private pool among the rice fields"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </ScaleImage>
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <p className="text-label">Our philosophy</p>
            <SplitHeading className="mt-4 text-h1 text-balance">Living in harmony and building lasting value</SplitHeading>
            <Reveal className="mt-8">
              <p className="text-lead text-pretty">
                We believe an exceptional property should provide comfort for everyday living, experiences worth enjoying, and value that can be
                carefully sustained over time.
              </p>
              <p className="mt-5 text-body text-pretty text-muted-foreground">
                Lovina Sky combines climate-responsive tropical design, considered landscaping, estate amenities, and structured management. Owners
                may live, holiday, or participate in managed rental opportunities, subject to unit designation and the applicable agreement.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Master plan (p. 8) and entrance (p. 9) */}
      <section id="estate" className="grain scroll-mt-24 section-y bg-surface-dark text-background">
        <div className="relative z-[2] container-page">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="text-label text-background/60">Master plan</p>
              <SplitHeading className="mt-4 text-h1 text-balance">A planned 2.51-hectare estate</SplitHeading>
            </div>
            <Reveal className="lg:col-span-4 lg:col-start-9 lg:pb-2">
              <p className="text-body text-pretty text-background/75">
                Discover a quieter side of Bali, and a beautiful place to call your own. Residential privacy with the convenience of an integrated
                community.
              </p>
            </Reveal>
          </div>

          <ScaleImage className="mt-12 aspect-[4/3] rounded-xl md:mt-16 md:aspect-[1176/664]">
            <Image
              src={image("masterPlan")}
              alt="Lovina Sky master plan between the North Bali Sea and the rice fields, with the Aruna, Vespera, Altura A, Altura B and Ravisha villa clusters"
              fill
              sizes="100vw"
              className="object-cover"
            />
          </ScaleImage>

          <Reveal as="ul" stagger={0.08} className="mt-12 grid gap-x-8 border-t border-background/15 sm:grid-cols-2 lg:grid-cols-4">
            {ESTATE_POINTS.map((point) => (
              <li key={point} className="flex gap-3 border-b border-background/15 py-5 text-background/85 lg:border-b-0">
                <CheckIcon className="mt-1 size-4 shrink-0 text-background/60" strokeWidth={2} aria-hidden="true" />
                {point}
              </li>
            ))}
          </Reveal>

          <div className="mt-20 grid gap-12 md:mt-28 lg:grid-cols-12 lg:items-center lg:gap-8">
            <div className="lg:col-span-7">
              <ScaleImage className="aspect-[2/1] rounded-xl">
                <Image
                  src={image("entranceGate")}
                  alt="Spacious landscaped entrance with the Lovina Sky sign and the one-gate security post"
                  fill
                  sizes="(min-width: 1024px) 58vw, 100vw"
                  className="object-cover"
                />
              </ScaleImage>
            </div>
            <Reveal className="lg:col-span-4 lg:col-start-9">
              <p className="text-label text-background/60">Entrance</p>
              <h3 className="mt-4 text-h2 text-balance">Your private tropical retreat</h3>
              <p className="mt-6 text-body text-pretty text-background/75">
                A spacious, landscaped entrance and 24-hour one-gate security offer greater privacy, comfort and peace of mind. Enjoy your villa as a
                holiday home, with professional rental management offering the potential for passive income and long-term capital growth.
              </p>
              <p className="mt-6 text-lead text-pretty">Live beautifully. Holiday freely. Invest in your future.</p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* The Cluster Collection (p. 13) */}
      {clusters.length > 0 && (
        <section className="section-y">
          <div className="container-page">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-8">
                <p className="text-label">The Cluster Collection</p>
                <SplitHeading className="mt-4 text-h1 text-balance">Homes for different space, outlook and ownership preferences</SplitHeading>
              </div>
              <Reveal className="lg:col-span-4 lg:pb-2">
                <Link href="/properties" className="inline-flex items-center gap-2 text-sm font-medium link-draw">
                  All {clusters.length} villa types <ArrowRightIcon className="size-4" />
                </Link>
              </Reveal>
            </div>

            <div className="mt-12 md:mt-16">
              <FeaturedStack properties={clusters} areas={areas} />
            </div>

            <Reveal className="mt-16 overflow-x-auto md:mt-24">
              <table className="w-full min-w-[40rem] border-y border-border text-left text-[0.9375rem]">
                <caption className="sr-only">Lovina Sky villa clusters</caption>
                <thead>
                  <tr className="border-b border-border text-label">
                    <th scope="col" className="py-4 pr-6 font-normal">Cluster</th>
                    <th scope="col" className="py-4 pr-6 font-normal">Character</th>
                    <th scope="col" className="py-4 pr-6 font-normal">Land</th>
                    <th scope="col" className="py-4 pr-6 font-normal">Building</th>
                    <th scope="col" className="py-4 text-right font-normal">Planned units</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {clusters.map((c) => (
                    <tr key={c.id}>
                      <th scope="row" className="py-4 pr-6 font-medium">
                        <Link href={`/properties/${c.slug}`} className="link-draw">
                          {c.title.split(",")[0]}
                        </Link>
                      </th>
                      <td className="py-4 pr-6 text-muted-foreground">{CLUSTER_CHARACTER[c.id] ?? c.summary}</td>
                      <td className="py-4 pr-6 tabular-nums">{formatLand(c) ?? "—"}</td>
                      <td className="py-4 pr-6 tabular-nums">{formatBuilding(c) ?? "—"}</td>
                      <td className="py-4 text-right tabular-nums">{c.plannedUnits ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-4 text-sm text-muted-foreground">
                Unit numbers, types and availability must be aligned with the final master plan and confirmed inventory.
              </p>
            </Reveal>
          </div>
        </section>
      )}

      {/* A prime Lovina location (pp. 5-7) */}
      <section id="location" className="grain scroll-mt-24 section-y bg-surface-dark text-background">
        <div className="relative z-[2] container-page">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="text-label text-background/60">Singaraja–Seririt Main Road, Buleleng, Bali</p>
              <SplitHeading className="mt-4 text-h1 text-balance">A prime Lovina location</SplitHeading>
            </div>
            <Reveal className="lg:col-span-5 lg:pb-2">
              <p className="text-body text-pretty text-background/75">
                Lovina Sky is located on the main Singaraja–Seririt corridor, directly opposite Grilled Fish Tanjung Alam. The site provides
                convenient access to central Lovina, Singaraja and North Bali destinations. Beach access lies across the main road.
              </p>
            </Reveal>
          </div>

          <Reveal className="mt-12 md:mt-16">
            <div className="relative aspect-[3/2] overflow-hidden rounded-xl bg-background">
              <Image
                src={image("exploreBaliMap")}
                alt="Map of Bali showing Lovina Sky in the north, with travel times to Lovina's beaches, waterfalls, Ubud, Kintamani and the airport"
                fill
                sizes="(min-width: 1280px) 1200px, 100vw"
                className="object-contain"
              />
            </div>
          </Reveal>

          <div className="mt-16 grid gap-14 lg:grid-cols-2 lg:gap-12">
            <Reveal>
              <h3 className="text-h3">Destinations near Lovina Sky</h3>
              <p className="mt-2 text-sm text-background/60">Everyday conveniences and Lovina experiences within easy reach</p>
              <div className="mt-6">
                <NearbyList places={NEARBY} tone="light" />
              </div>
              <p className="mt-4 text-sm text-background/60">{nearbyFootnote(NEARBY)}</p>
            </Reveal>
            <Reveal delay={0.1}>
              <h3 className="text-h3">Exploring Bali from Lovina</h3>
              <p className="mt-2 text-sm text-background/60">Nature, culture and island-wide journeys</p>
              <div className="mt-6">
                <NearbyList places={EXPLORE_BALI} tone="light" />
              </div>
              <p className="mt-4 text-sm text-background/60">
                Distances and travel times depend on route, weather, final destination and traffic conditions.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Why North Bali (p. 24) */}
      <section className="section-y overflow-x-clip">
        <div className="container-page">
          <Reveal>
            <h2 className="max-w-6xl text-h1 text-balance">
              Why North Bali: a calmer setting with a growing range of experiences
            </h2>
          </Reveal>
          <div className="mt-14 grid gap-12 md:mt-20 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-5">
              <ScaleImage className="aspect-[4/5] rounded-xl">
                <Image
                  src={image("whyNorthBali")}
                  alt="Lovina dolphin sunrise, Banyumala twin waterfall, Banjar hot springs and the Munduk highlands"
                  fill
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="object-cover"
                />
              </ScaleImage>
            </div>
            <Reveal className="lg:col-span-6 lg:col-start-7 lg:self-center">
              <p className="text-lead text-pretty">
                Lovina is known for its relaxed coastline, dolphin tours, marine activities, waterfalls, hot springs, green hills and authentic local
                life.
              </p>
              <p className="mt-6 text-label">Lovina · Dolphins · Waterfalls · Hot springs</p>
              <p className="mt-6 text-body text-pretty text-muted-foreground">
                North Bali offers a distinct alternative for owners seeking tranquillity, daily convenience and varied experiences away from the
                island&apos;s busier southern districts.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Holiday villa management (p. 22) and ownership and rental potential (p. 23) */}
      <section className="section-y bg-secondary">
        <div className="container-page">
          <div className="max-w-4xl">
            <p className="text-label">Live · Holiday · Managed rental</p>
            <SplitHeading className="mt-4 text-h1 text-balance">Flexibility to live, holiday or pursue rental income</SplitHeading>
          </div>
          <div className="mt-14 grid gap-12 md:mt-20 md:grid-cols-2 md:gap-8">
            <FeatureCard
              src={image("management")}
              alt="Lovina Sky staff welcoming guests at a villa"
              label="Marketing · Reservations · Guests · Reporting"
              title="Holiday villa management"
              lead="Enjoy your property with structured management support."
              body="For owners selecting a management service, the proposed scope may include marketing, reservations, guest services, housekeeping, villa maintenance, pool and garden care, and periodic operating and financial reports."
              note="Fees, revenue allocation, owner-use periods, operating standards and each party's obligations will be defined in a separate management agreement."
            />
            <FeatureCard
              src={image("ownershipRental")}
              alt="Two-storey villa with a private pool and garden"
              label="Live · Holiday · Managed rental"
              title="Ownership and rental potential"
              lead="Owners may use an eligible unit as a private residence, holiday home, retreat or property offered for rent through an agreed management arrangement."
              note="Rental potential depends on rates, occupancy, seasonality, operating costs, taxes and management performance. Any financial illustration represents a projection based on stated assumptions, not a guaranteed return."
              className="md:mt-24"
            />
          </div>
        </div>
      </section>

      {/* Building quality (p. 25) and estate security (p. 26) */}
      <section className="section-y">
        <div className="container-page grid gap-12 md:grid-cols-2 md:gap-8">
          <FeatureCard
            src={image("buildingMaterials")}
            alt="Stone, timber, glass and tile samples beside a finished villa"
            label="Material palette and specification details"
            title="Building quality and specifications"
            lead="Materials selected for comfort, appearance and ease of maintenance."
            body="Each villa type will have a technical specification schedule covering structure, roofing, walls, floors, ceilings, doors, windows, sanitary ware, kitchens, electrical and plumbing systems, pool systems, landscaping and package inclusions."
            points={QUALITY_POINTS}
            note="Where a stated brand or material is unavailable, an equivalent may be used subject to the quality standard defined in the agreement."
          />
          <FeatureCard
            src={image("estateSecurity")}
            alt="Security officer greeting a car at the Lovina Sky gate"
            label="Security · Pedestrian routes · Maintenance"
            title="Estate security and maintenance"
            lead="A well-kept estate requires consistent management."
            body="Lovina Sky is planned with controlled access, 24-hour security, estate lighting, road and pedestrian maintenance, landscape care and management of shared facilities."
            note="Estate fees, facility-use standards, renovation controls, rental provisions and resident regulations will be set out in the estate management rules and relevant agreements."
            className="md:mt-24"
          />
        </div>
        <div className="container-page mt-16 flex flex-col gap-4 border-t border-border pt-10 sm:flex-row sm:items-center sm:justify-between md:mt-24">
          <p className="max-w-xl text-body text-pretty text-muted-foreground">
            Request the master plan, floor plans, price list, specifications, payment schedule, legal documents and managed-rental illustration.
          </p>
          <a href={askWa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-medium link-draw">
            Ask our sales team on WhatsApp <ArrowUpRightIcon className="size-4" />
          </a>
        </div>
      </section>
    </>
  );
}

function FeatureCard({
  src,
  alt,
  label,
  title,
  lead,
  body,
  points,
  note,
  className,
}: {
  src: string;
  alt: string;
  label: string;
  title: string;
  lead: string;
  body?: string;
  points?: string[];
  note?: string;
  className?: string;
}) {
  return (
    <Reveal as="article" className={className}>
      <ScaleImage className="aspect-[4/5] rounded-xl">
        <Image src={src} alt={alt} fill sizes="(min-width: 768px) 45vw, 100vw" className="object-cover" />
      </ScaleImage>
      <p className="mt-8 text-label">{label}</p>
      <h3 className="mt-3 text-h2 text-balance">{title}</h3>
      <p className="mt-5 text-lead text-pretty">{lead}</p>
      {body && <p className="mt-4 text-body text-pretty text-muted-foreground">{body}</p>}
      {points && (
        <ul className="mt-6 grid border-t border-border">
          {points.map((p) => (
            <li key={p} className="flex gap-3 border-b border-border py-3 text-[0.9375rem]">
              <CheckIcon className="mt-1 size-4 shrink-0 text-success" strokeWidth={2} aria-hidden="true" />
              {p}
            </li>
          ))}
        </ul>
      )}
      {note && <p className="mt-5 text-sm text-pretty text-muted-foreground">{note}</p>}
    </Reveal>
  );
}
