import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeftIcon, ArrowRightIcon, MapPinIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Reveal, ScaleImage, ScrubText, SplitHeading, StackCards } from "@/components/motion";
import { Gallery } from "@/components/site/gallery";
import { Price } from "@/components/site/currency";
import { PropertyBadge, PropertyCard } from "@/components/site/property-card";
import { FaqAccordion } from "@/components/site/faq-accordion";
import { InquiryForm } from "@/components/site/inquiry-form";
import { JsonLd } from "@/components/site/json-ld";
import { WhatsAppIcon } from "@/components/site/icons";
import { AnswerBlock, CostsBlock, LegalBlock, LocationBlock, OwnershipBlock, RentalPotentialBlock, RentInfoBlock } from "@/components/site/answer-blocks";
import { AskButton } from "@/components/site/ask";
import { MobileCtaBar } from "@/components/site/mobile-cta-bar";
import { SectionNav, type SectionNavItem } from "@/components/listing/section-nav";
import { ViewingCta } from "@/components/listing/viewing-cta";
import { getAreas, getPropertyBySlug, getPropertyFaqs, getPublicProperties, getSettings, getSimilarProperties } from "@/lib/data";
import { amenityLabel, formatArea, formatBuilding, formatDriveTime, formatLand, FURNISHING_LABEL, LISTING_LABEL, OWNERSHIP_LABEL, OWNERSHIP_SHORT, TYPE_LABEL } from "@/lib/labels";
import { absoluteUrl, SITE_URL } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structured-data";
import { whatsappLink } from "@/lib/whatsapp";
import type { Property, PropertyImage } from "@/lib/types";
import { cn } from "@/lib/utils";

export async function generateStaticParams() {
  const properties = await getPublicProperties();
  return properties.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/properties/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getPropertyBySlug(slug);
  if (!p) return { title: "Property not found", robots: { index: false } };
  const cover = p.images[0];
  return {
    ...pageMetadata({
      title: p.seoTitle ?? p.title,
      description: p.seoDescription ?? p.summary,
      path: `/properties/${p.slug}`,
      images: cover ? [{ url: cover.url, alt: cover.alt }] : undefined,
    }),
    robots: p.status === "sold" ? { index: false, follow: true } : undefined,
  };
}

export default function PropertyPage({ params }: PageProps<"/properties/[slug]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <PropertyDetail params={params} />
    </Suspense>
  );
}

// What the brochure invites buyers to request from the sales team.
const QUICK_CHIPS = (p: Property) => [
  { label: "Price list and payment schedule", intent: "negotiate" as const, message: `Could you send the price list and payment schedule for ${p.title}?` },
  { label: "Floor plans and specifications", intent: "legal_docs" as const, message: `Could you send the floor plans and specifications for ${p.title}?` },
  { label: "Arrange a site visit", intent: "viewing" as const, message: `I'd like to arrange a private site visit to see ${p.title}.` },
  { label: "Managed-rental illustration", intent: "general" as const, message: `Could you share the managed-rental illustration for ${p.title}?` },
];

type KeyFact = { value: string; label: string; note?: string };

/** Up to four headline numbers for the stacked cards in "The property". */
function keyFacts(p: Property): KeyFact[] {
  const beach = [...p.nearby].filter((n) => n.kind === "beach").sort((a, b) => a.minutes - b.minutes)[0];
  return [
    p.buildingSizeM2 !== null && {
      value: formatArea(p.buildingSizeM2)!,
      label: "Built area",
      note: p.furnishing ? FURNISHING_LABEL[p.furnishing] : undefined,
    },
    p.landSizeM2 !== null && {
      value: formatLand(p)!,
      label: "Land",
      note: p.ownership && p.listingType !== "rent" ? OWNERSHIP_LABEL[p.ownership] : undefined,
    },
    beach &&
      (beach.travel
        ? { value: beach.travel.replace(/ on foot$/, ""), label: "To the beach on foot", note: beach.place }
        : { value: formatDriveTime(beach.minutes), label: "To the beach by car", note: beach.place }),
    p.plannedUnits && { value: String(p.plannedUnits), label: "Planned units in this cluster" },
    p.yearBuilt !== null && { value: String(p.yearBuilt), label: "Year built" },
  ]
    .filter(Boolean)
    .slice(0, 4) as KeyFact[];
}

async function PropertyDetail({ params }: Pick<PageProps<"/properties/[slug]">, "params">) {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);
  if (!property) notFound();

  const [settings, areas, faqs, similar] = await Promise.all([
    getSettings(),
    getAreas(),
    getPropertyFaqs(property.id),
    getSimilarProperties(property),
  ]);
  const area = areas.find((a) => a.slug === property.areaId);
  const sold = property.status === "sold";
  const isRent = property.listingType === "rent";
  const url = absoluteUrl(`/properties/${property.slug}`);
  const wa = whatsappLink(settings.whatsapp, `Hi, I'm interested in ${property.title}: ${url}`);
  const paragraphs = property.description.split(/\n{2,}/).filter(Boolean);
  const hours = [settings.responsePromise, settings.serviceHours].filter(Boolean).join(", ");
  const location =
    property.address && area && property.address.includes(area.name)
      ? property.address
      : [property.address, area?.name ?? "North Bali"].filter(Boolean).join(", ");

  const facts = [
    property.bedrooms !== null && { label: property.bedrooms === 1 ? "Bedroom" : "Bedrooms", value: String(property.bedrooms) },
    property.bathrooms !== null && { label: property.bathrooms === 1 ? "Bathroom" : "Bathrooms", value: String(property.bathrooms) },
    formatBuilding(property) && { label: "Building", value: formatBuilding(property)! },
    property.landSizeM2 !== null && { label: "Land", value: formatLand(property)! },
    property.plannedUnits && { label: "Planned units", value: String(property.plannedUnits) },
    property.yearBuilt !== null && { label: "Built", value: String(property.yearBuilt) },
    property.furnishing !== null && { label: "Furnishing", value: FURNISHING_LABEL[property.furnishing] },
  ].filter(Boolean) as { label: string; value: string }[];

  const stack = keyFacts(property);
  const stackPhotos = property.images.slice(1);
  const featurePhoto: PropertyImage | undefined = property.images[3] ?? property.images.at(-1);

  const nav = [
    !isRent && property.ownership && ["#ownership", "Ownership"],
    !isRent && property.legalDocs.length > 0 && ["#legal", "Legal checklist"],
    ["#about", "The villa"],
    ["#location", "Location"],
    property.extraCosts.length > 0 && ["#costs", "Costs"],
    isRent && ["#rent", "Renting"],
    !isRent && property.rentalNightlyIdr !== null && property.rentalOccupancyPct !== null && ["#rental-potential", "Rental potential"],
    faqs.length > 0 && ["#faq", "Questions"],
    ["#inquire", sold ? "Ask about similar" : "Request details or a site visit"],
  ]
    .filter(Boolean)
    .map((item) => {
      const [href, label] = item as [`#${string}`, string];
      return { href, label } satisfies SectionNavItem;
    });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Residence",
    name: property.title,
    description: property.summary,
    url,
    image: property.images.map((i) => absoluteUrl(i.url)),
    address: {
      "@type": "PostalAddress",
      ...(property.address ? { streetAddress: property.address } : {}),
      addressLocality: area?.name ?? "North Bali",
      addressRegion: "Bali",
      addressCountry: "ID",
    },
    ...(property.buildingSizeM2 ? { floorSize: { "@type": "QuantitativeValue", value: property.buildingSizeM2, unitCode: "MTK" } } : {}),
    ...(property.bedrooms ? { numberOfBedrooms: property.bedrooms, numberOfRooms: property.bedrooms } : {}),
    ...(property.bathrooms ? { numberOfBathroomsTotal: property.bathrooms } : {}),
    ...(property.amenities.length > 0
      ? { amenityFeature: property.amenities.map((a) => ({ "@type": "LocationFeatureSpecification", name: amenityLabel(a), value: true })) }
      : {}),
    containedInPlace: { "@id": `${SITE_URL}/#estate` },
    ...(property.priceIdr && !sold
      ? {
          offers: {
            "@type": "Offer",
            price: property.priceIdr,
            priceCurrency: "IDR",
            availability: "https://schema.org/InStock",
            businessFunction: isRent ? "http://purl.org/goodrelations/v1#LeaseOut" : "http://purl.org/goodrelations/v1#Sell",
          },
        }
      : {}),
  };

  const priceBlock = sold ? (
    <p className="text-price text-muted-foreground">Sold</p>
  ) : (
    <>
      <p className="text-label">{isRent ? "Rent" : property.priceIdr === null ? "Price" : "Asking price"}</p>
      <Price idr={property.priceIdr} period={property.pricePeriod} size="large" className="mt-2" />
      {property.isNegotiable && (
        <p className="mt-3 inline-flex items-center gap-2 text-sm text-success">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-success" />
          Negotiable
        </p>
      )}
    </>
  );

  const ctas = (
    <div className="grid gap-2">
      <Button asChild size="xl" className="rounded-full">
        <ViewingCta propertyTitle={sold ? undefined : property.title}>{sold ? "Ask about similar villas" : "Arrange a site visit"}</ViewingCta>
      </Button>
      <Button asChild size="xl" variant="outline" className="rounded-full">
        <a href={wa} target="_blank" rel="noopener noreferrer">
          <WhatsAppIcon className="size-4" /> WhatsApp us
        </a>
      </Button>
    </div>
  );

  return (
    <>
      <JsonLd data={jsonLd} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Villa types", path: "/properties" },
          { name: property.title.split(",")[0], path: `/properties/${property.slug}` },
        ])}
      />
      {faqs.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
          }}
        />
      )}

      {/* Title and gallery */}
      <div className="container-page pt-8 md:pt-12">
        <Link
          href="/properties"
          className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeftIcon className="size-4" strokeWidth={1.5} aria-hidden="true" /> All villa types
        </Link>
        <div className="mt-6 flex flex-col gap-5 md:mt-8 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
          <SplitHeading as="h1" trigger="load" className="max-w-5xl text-h1 text-balance">
            {property.title}
          </SplitHeading>
          <p className="flex shrink-0 animate-rise items-center gap-2 text-muted-foreground [animation-delay:250ms] lg:pb-2">
            <MapPinIcon className="size-4 text-accent" strokeWidth={1.5} aria-hidden="true" />
            {location}
          </p>
        </div>
        <div className="mt-8 md:mt-12">
          <Gallery images={property.images} title={property.title} />
        </div>
      </div>

      {/* Long read with sticky price panel */}
      <div className="container-page grid gap-12 pt-14 pb-20 md:pt-20 lg:grid-cols-12 lg:gap-16 lg:pb-28">
        <article className="min-w-0 lg:col-span-8">
          <header>
            <ul className="flex flex-wrap gap-2">
              <li>
                {sold ? <PropertyBadge tone="sold">Sold</PropertyBadge> : <PropertyBadge tone="outline">{LISTING_LABEL[property.listingType]}</PropertyBadge>}
              </li>
              <li>
                <PropertyBadge tone="outline">{TYPE_LABEL[property.propertyType]}</PropertyBadge>
              </li>
              {property.ownership && (
                <li>
                  <PropertyBadge tone="outline">{OWNERSHIP_SHORT[property.ownership]}</PropertyBadge>
                </li>
              )}
            </ul>

            {facts.length > 0 && (
              <Reveal as="dl" stagger={0.06} y={16} className="mt-8 grid grid-cols-2 border-y border-border sm:grid-cols-3 xl:grid-cols-6">
                {facts.map(({ label, value }) => (
                  <div key={label} className="flex flex-col-reverse gap-1 border-b border-border py-5 pr-4 sm:border-b-0 xl:border-r xl:pl-5 xl:first:pl-0 xl:last:border-r-0">
                    <dt className="text-label">{label}</dt>
                    <dd className="text-xl font-light tracking-[-0.01em] tabular-nums">{value}</dd>
                  </div>
                ))}
              </Reveal>
            )}

            <div className="mt-10 rounded-xl bg-card p-6 lg:hidden">
              {priceBlock}
              <div className="mt-6">{ctas}</div>
              {hours && <p className="mt-4 text-sm text-muted-foreground">{hours}</p>}
            </div>

            {sold && (
              <p className="mt-10 max-w-[64ch] rounded-lg bg-secondary px-6 py-5 text-body">
                This property has been sold. We often have similar villas that are not listed yet.{" "}
                <a href="#similar" className="text-accent underline decoration-accent/35 underline-offset-4 hover:decoration-accent">
                  See similar properties
                </a>{" "}
                or <AskButton message={`I saw that ${property.title} is sold. Do you have anything similar?`}>ask us</AskButton>.
              </p>
            )}

            <ScrubText
              text={property.summary}
              className="mt-14 max-w-[30ch] text-[clamp(1.625rem,1.2rem+1.4vw,2.5rem)] leading-[1.25] font-light tracking-[-0.025em] text-pretty md:mt-20"
            />

            <SectionNav items={nav} layout="row" className="mt-12 lg:hidden" />
          </header>

          <div className="mt-16 md:mt-24">
            {property.ownership && <OwnershipBlock property={property} />}
            {property.legalDocs.length > 0 && <LegalBlock property={property} />}

            <AnswerBlock id="about" title="The villa" question="What is it like to live here?">
              <div className="space-y-5 text-body text-pretty text-muted-foreground">
                {paragraphs.map((para, i) => (
                  <p key={i} className={cn("max-w-[64ch]", i === 0 && "text-lead text-foreground")}>
                    {para}
                  </p>
                ))}
              </div>
              {property.amenities.length > 0 && (
                <div className="mt-10">
                  <h3 className="text-sm font-medium">Features</h3>
                  <ul className="mt-4 grid gap-x-8 border-t border-border sm:grid-cols-2">
                    {property.amenities.map((a) => (
                      <li key={a} className="border-b border-border py-3 text-foreground/90">
                        {amenityLabel(a)}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {stack.length >= 2 && stackPhotos.length > 0 && (
                <StackCards top={104} className="mt-14">
                  {stack.map((f, i) => {
                    const img = stackPhotos[i % stackPhotos.length];
                    return (
                      <div key={f.label} className="grid overflow-hidden rounded-xl bg-card shadow-soft sm:grid-cols-2 sm:h-[22rem]">
                        <div className="relative aspect-[4/3] sm:aspect-auto">
                          <Image src={img.url} alt="" fill sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                        </div>
                        <div className="flex flex-col justify-end gap-2 p-6 md:p-8">
                          <p className="text-h1 tabular-nums">{f.value}</p>
                          <p className="text-body">{f.label}</p>
                          {f.note && <p className="text-sm text-muted-foreground">{f.note}</p>}
                        </div>
                      </div>
                    );
                  })}
                </StackCards>
              )}
            </AnswerBlock>

            <LocationBlock property={property} area={area} />
            {property.extraCosts.length > 0 && <CostsBlock property={property} />}
            <RentInfoBlock property={property} />
            <RentalPotentialBlock property={property} />

            {faqs.length > 0 && (
              <AnswerBlock id="faq" title="Questions about this property" question="What else do buyers ask?">
                <FaqAccordion faqs={faqs} />
              </AnswerBlock>
            )}
          </div>
        </article>

        <aside className="hidden lg:col-span-4 lg:block" aria-label="Price and contact">
          <div className="sticky top-28 grid gap-10">
            <div className="rounded-xl bg-card p-7 shadow-soft">
              {priceBlock}
              <div className="mt-7">{ctas}</div>
              {hours && <p className="mt-4 text-center text-sm text-muted-foreground">{hours}</p>}
              {!isRent && property.ownership && (
                <dl className="mt-6 divide-y divide-border border-t border-border text-sm">
                  <div className="flex items-center justify-between gap-4 py-3">
                    <dt className="text-muted-foreground">Ownership</dt>
                    <dd>
                      <a href="#ownership" className="link-draw">
                        {OWNERSHIP_SHORT[property.ownership]}
                        {property.leaseYearsLeft ? `, ${property.leaseYearsLeft} yrs` : ""}
                      </a>
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 py-3">
                    <dt className="text-muted-foreground">Documents</dt>
                    <dd>
                      <a href="#legal" className="link-draw">
                        {property.legalDocs.filter((d) => d.status === "available").length} available
                      </a>
                    </dd>
                  </div>
                </dl>
              )}
            </div>
            <SectionNav items={nav} className="hidden px-1 [@media(min-height:52rem)]:block" />
          </div>
        </aside>
      </div>

      {featurePhoto && property.images.length > 3 && (
        <div className="container-page pb-20 lg:pb-28">
          <ScaleImage className="aspect-[4/3] rounded-xl md:aspect-[21/9]">
            <Image src={featurePhoto.url} alt={featurePhoto.alt || property.title} fill sizes="100vw" className="object-cover" />
          </ScaleImage>
        </div>
      )}

      {/* Inquiry */}
      <section id="inquire" className="grain scroll-mt-24 bg-surface-dark text-background section-y">
        <div className="container-page relative z-10 grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SplitHeading as="h2" className="text-h2 text-balance">
              {sold ? "Looking for something similar?" : "Arrange a private site visit"}
            </SplitHeading>
            <p className="mt-6 max-w-md text-lead text-pretty text-background/70">
              Visit Lovina Sky to experience the setting, explore available plots, understand view orientation and discuss the villa type that best
              suits your requirements.
            </p>
            <p className="mt-4 max-w-md text-sm text-pretty text-background/60">
              Our sales team can send the master plan, floor plans, price list, specifications, payment schedule, legal documents and managed-rental
              illustration.
            </p>
            <Button asChild size="xl" variant="outline-light" className="mt-8 rounded-full">
              <a href={wa} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon className="size-4" /> Message us on WhatsApp
              </a>
            </Button>
          </div>
          <div className="rounded-xl bg-background p-6 text-foreground md:p-10 lg:col-span-8">
            <InquiryForm propertyTitle={property.title} chips={QUICK_CHIPS(property)} whatsappNumber={settings.whatsapp} />
          </div>
        </div>
      </section>

      {similar.length > 0 && (
        <section id="similar" className="scroll-mt-24 section-y">
          <div className="container-page">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <SplitHeading as="h2" className="text-h2 text-balance">
                Other villa types at Lovina Sky
              </SplitHeading>
              <Link href="/properties" className="link-draw inline-flex min-h-11 items-center gap-2 self-start text-sm md:self-auto">
                All villa types <ArrowRightIcon className="size-4" strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </div>
            <ul className="mt-12 grid gap-x-8 gap-y-14 md:mt-16 md:grid-cols-12">
              {similar.map((p, i) => (
                <Reveal
                  as="li"
                  key={p.id}
                  y={40}
                  delay={i * 0.1}
                  className={cn(
                    similar.length === 1 && "md:col-span-8",
                    similar.length === 2 && (i === 0 ? "md:col-span-7" : "md:col-span-5 md:mt-24"),
                    similar.length >= 3 && (i === 0 ? "md:col-span-6" : i === 1 ? "md:col-span-3 md:mt-20" : "md:col-span-3 md:mt-40"),
                  )}
                >
                  <PropertyCard
                    property={p}
                    areas={areas}
                    imageClassName={similar.length >= 3 && i > 0 ? "aspect-[3/4]" : i === 0 ? "aspect-[4/3]" : "aspect-[4/5]"}
                    sizes={i === 0 ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 100vw"}
                  />
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}

      <MobileCtaBar>
        <div className="min-w-0 flex-1">
          {sold ? (
            <p className="text-muted-foreground">Sold</p>
          ) : (
            <Price idr={property.priceIdr} period={property.pricePeriod} className="[&>p:first-child]:text-base" />
          )}
        </div>
        <Button asChild size="xl" className="h-11 rounded-full px-5">
          <ViewingCta propertyTitle={sold ? undefined : property.title}>{sold ? "Ask us" : "Site visit"}</ViewingCta>
        </Button>
        <Button asChild size="icon-lg" variant="outline" className="size-11 rounded-full" aria-label="WhatsApp">
          <a href={wa} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon className="size-5" />
          </a>
        </Button>
      </MobileCtaBar>
    </>
  );
}

function DetailSkeleton() {
  return (
    <div className="container-page pt-8 md:pt-12" aria-hidden="true">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="mt-8 h-16 w-3/4 md:h-20" />
      <div className="mt-8 grid gap-3 md:mt-12 md:h-[min(76vh,720px)] md:grid-cols-12 md:grid-rows-[3fr_2fr]">
        <Skeleton className="aspect-[4/5] rounded-xl sm:aspect-[4/3] md:col-span-8 md:row-span-2 md:aspect-auto" />
        <Skeleton className="hidden rounded-xl md:col-span-4 md:block" />
        <Skeleton className="hidden rounded-xl md:col-span-4 md:block" />
      </div>
      <div className="mt-16 grid gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <Skeleton className="h-8 w-60" />
          <Skeleton className="h-24 w-full" />
        </div>
        <Skeleton className="hidden h-80 rounded-xl lg:col-span-4 lg:block" />
      </div>
    </div>
  );
}
