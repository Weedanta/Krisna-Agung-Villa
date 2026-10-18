import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BathIcon, BedDoubleIcon, CalendarIcon, ChevronLeftIcon, HomeIcon, LandPlotIcon, MapPinIcon, SofaIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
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
import { getAreas, getPropertyBySlug, getPropertyFaqs, getPublicProperties, getSettings, getSimilarProperties } from "@/lib/data";
import { amenityLabel, formatArea, FURNISHING_LABEL, LISTING_LABEL, OWNERSHIP_SHORT, TYPE_LABEL } from "@/lib/labels";
import { absoluteUrl } from "@/lib/site";
import { whatsappLink } from "@/lib/whatsapp";
import type { Property } from "@/lib/types";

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
    title: p.seoTitle ?? p.title,
    description: p.seoDescription ?? p.summary,
    alternates: { canonical: `/properties/${p.slug}` },
    robots: p.status === "sold" ? { index: false, follow: true } : undefined,
    openGraph: {
      title: p.title,
      description: p.summary,
      url: `/properties/${p.slug}`,
      images: cover ? [{ url: cover.url, alt: cover.alt }] : undefined,
    },
  };
}

export default function PropertyPage({ params }: PageProps<"/properties/[slug]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <PropertyDetail params={params} />
    </Suspense>
  );
}

const QUICK_CHIPS = (p: Property) =>
  [
    { label: "Is the price negotiable?", intent: "negotiate" as const, message: `Is the price of ${p.title} negotiable?` },
    p.listingType !== "rent" && {
      label: "Can I see the certificate?",
      intent: "legal_docs" as const,
      message: `Could you share a copy of the land certificate and permits for ${p.title}?`,
    },
    { label: "Video-call viewing", intent: "viewing" as const, message: `I'd like a video-call viewing of ${p.title}.` },
    p.listingType !== "rent" && {
      label: "Can a foreigner buy this?",
      intent: "general" as const,
      message: `I'm not an Indonesian citizen. How could I buy ${p.title}?`,
    },
  ].filter(Boolean) as { label: string; intent: "negotiate" | "legal_docs" | "viewing" | "general"; message: string }[];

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
  const url = absoluteUrl(`/properties/${property.slug}`);
  const wa = whatsappLink(settings.whatsapp, `Hi, I'm interested in ${property.title} – ${url}`);
  const paragraphs = property.description.split(/\n{2,}/).filter(Boolean);

  const facts = [
    property.bedrooms !== null && { icon: BedDoubleIcon, label: "Bedrooms", value: String(property.bedrooms) },
    property.bathrooms !== null && { icon: BathIcon, label: "Bathrooms", value: String(property.bathrooms) },
    property.buildingSizeM2 !== null && { icon: HomeIcon, label: "Building", value: formatArea(property.buildingSizeM2)! },
    property.landSizeM2 !== null && { icon: LandPlotIcon, label: "Land", value: formatArea(property.landSizeM2)! },
    property.yearBuilt !== null && { icon: CalendarIcon, label: "Built", value: String(property.yearBuilt) },
    property.furnishing !== null && { icon: SofaIcon, label: "Furnishing", value: FURNISHING_LABEL[property.furnishing] },
  ].filter(Boolean) as { icon: typeof BedDoubleIcon; label: string; value: string }[];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Residence",
    name: property.title,
    description: property.summary,
    url,
    image: property.images.map((i) => i.url),
    address: { "@type": "PostalAddress", addressLocality: area?.name ?? "North Bali", addressRegion: "Bali", addressCountry: "ID" },
    ...(property.landSizeM2 ? { floorSize: { "@type": "QuantitativeValue", value: property.buildingSizeM2 ?? property.landSizeM2, unitCode: "MTK" } } : {}),
    ...(property.bedrooms ? { numberOfRooms: property.bedrooms } : {}),
    ...(property.priceIdr && !sold
      ? {
          offers: {
            "@type": "Offer",
            price: property.priceIdr,
            priceCurrency: "IDR",
            availability: "https://schema.org/InStock",
            businessFunction: property.listingType === "rent" ? "http://purl.org/goodrelations/v1#LeaseOut" : "http://purl.org/goodrelations/v1#Sell",
          },
        }
      : {}),
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      {faqs.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
          }}
        />
      )}

      <div className="container-page pt-6 md:pt-8">
        <Link href="/properties" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeftIcon className="size-4" /> All properties
        </Link>
        <div className="mt-4">
          <Gallery images={property.images} title={property.title} />
        </div>
      </div>

      <div className="container-page grid gap-10 pt-10 pb-24 lg:grid-cols-12 lg:gap-16">
        <article className="lg:col-span-8">
          <header>
            <div className="flex flex-wrap gap-2">
              {sold ? (
                <PropertyBadge tone="sold">Sold</PropertyBadge>
              ) : (
                <PropertyBadge tone="outline">{LISTING_LABEL[property.listingType]}</PropertyBadge>
              )}
              <PropertyBadge tone="outline">{TYPE_LABEL[property.propertyType]}</PropertyBadge>
              {property.ownership && <PropertyBadge tone="outline">{OWNERSHIP_SHORT[property.ownership]}</PropertyBadge>}
            </div>
            <h1 className="mt-5 text-h1 text-balance">{property.title}</h1>
            <p className="mt-4 flex items-center gap-2 text-muted-foreground">
              <MapPinIcon className="size-4 text-accent" strokeWidth={1.75} />
              {property.address && area && property.address.includes(area.name)
                ? property.address
                : [property.address, area?.name ?? "North Bali"].filter(Boolean).join(" · ")}
            </p>
            <p className="mt-5 max-w-[68ch] text-body text-pretty">{property.summary}</p>

            {facts.length > 0 && (
              <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-3">
                {facts.map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-center gap-3 bg-card px-5 py-4">
                    <Icon className="size-5 shrink-0 text-primary" strokeWidth={1.4} />
                    <div>
                      <dt className="text-xs text-muted-foreground">{label}</dt>
                      <dd className="font-semibold">{value}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            )}

            {sold && (
              <div className="mt-8 rounded-lg border border-destructive/30 bg-destructive/5 p-5 text-sm">
                This property has been sold. We often have similar villas that are not yet listed —{" "}
                <a href="#similar" className="font-semibold text-primary underline underline-offset-4">
                  see similar properties
                </a>{" "}
                or{" "}
                <AskButton message={`I saw that ${property.title} is sold. Do you have anything similar?`}>ask us</AskButton>.
              </div>
            )}

            <nav aria-label="On this page" className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              {[
                property.listingType !== "rent" && ["#ownership", "Ownership"],
                property.listingType !== "rent" && ["#legal", "Legal"],
                ["#about", "The property"],
                ["#location", "Location"],
                ["#costs", "Costs"],
                property.listingType === "rent" && ["#rent", "Renting"],
                faqs.length > 0 && ["#faq", "FAQ"],
                ["#inquire", "Ask a question"],
              ]
                .filter(Boolean)
                .map((item) => {
                  const [href, label] = item as [string, string];
                  return (
                    <a key={href} href={href} className="font-medium text-muted-foreground underline-offset-4 hover:text-primary hover:underline">
                      {label}
                    </a>
                  );
                })}
            </nav>
          </header>

          <div className="mt-6">
            <OwnershipBlock property={property} />
            <LegalBlock property={property} />

            <AnswerBlock id="about" eyebrow="Q · What is it really like?" title="The property">
              <div className="space-y-5 text-body text-muted-foreground">
                {paragraphs.map((para, i) => (
                  <p key={i} className="max-w-[68ch]">
                    {para}
                  </p>
                ))}
              </div>
              {property.amenities.length > 0 && (
                <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {property.amenities.map((a) => (
                    <li key={a} className="flex items-center gap-2 text-sm">
                      <span aria-hidden="true" className="size-1.5 rounded-full bg-brass" />
                      {amenityLabel(a)}
                    </li>
                  ))}
                </ul>
              )}
            </AnswerBlock>

            <LocationBlock property={property} area={area} />
            <CostsBlock property={property} />
            <RentInfoBlock property={property} />
            <RentalPotentialBlock property={property} />

            {faqs.length > 0 && (
              <AnswerBlock id="faq" eyebrow="Q · Anything else?" title="Questions about this property">
                <FaqAccordion faqs={faqs} />
              </AnswerBlock>
            )}
          </div>

          <section id="inquire" aria-labelledby="inquire-title" className="scroll-mt-24 mt-6 rounded-xl bg-secondary p-6 grain md:p-10">
            <p className="text-eyebrow text-primary">Ask or visit</p>
            <h2 id="inquire-title" className="mt-3 text-h2">
              {sold ? "Looking for something similar?" : "Ask a question or schedule a viewing"}
            </h2>
            <p className="mt-3 max-w-xl text-body text-muted-foreground">
              On site in North Bali or by video call from wherever you are. No account needed.
            </p>
            <div className="mt-8">
              <InquiryForm
                propertyId={property.id}
                propertyTitle={property.title}
                source="property_page"
                chips={QUICK_CHIPS(property)}
                responsePromise={settings.responsePromise}
                whatsappNumber={settings.whatsapp}
              />
            </div>
          </section>
        </article>

        <aside className="hidden lg:col-span-4 lg:block">
          <div className="sticky top-28 rounded-xl bg-card p-7 shadow-soft">
            {sold ? (
              <p className="text-2xl font-semibold text-muted-foreground">Sold</p>
            ) : (
              <>
                <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  {property.listingType === "rent" ? "Rent" : "Asking price"}
                </p>
                <Price idr={property.priceIdr} period={property.pricePeriod} size="large" className="mt-2" />
                {property.isNegotiable && <p className="mt-3 text-sm font-semibold text-success">Negotiable</p>}
              </>
            )}
            <div className="mt-6 grid gap-2">
              <Button asChild size="xl">
                <a href="#inquire">{sold ? "Ask about similar villas" : "Schedule a viewing"}</a>
              </Button>
              <Button asChild size="xl" variant="outline">
                <a href={wa} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon className="size-4" /> WhatsApp us
                </a>
              </Button>
            </div>
            <p className="mt-4 text-center text-xs text-muted-foreground">{settings.responsePromise} · {settings.serviceHours}</p>
            {property.listingType !== "rent" && property.ownership && (
              <div className="mt-6 border-t border-border pt-5 text-sm">
                <p className="flex justify-between">
                  <span className="text-muted-foreground">Ownership</span>
                  <a href="#ownership" className="font-semibold hover:text-primary">
                    {OWNERSHIP_SHORT[property.ownership]}
                    {property.leaseYearsLeft ? ` · ${property.leaseYearsLeft} yrs` : ""}
                  </a>
                </p>
                <p className="mt-2 flex justify-between">
                  <span className="text-muted-foreground">Documents</span>
                  <a href="#legal" className="font-semibold hover:text-primary">
                    {property.legalDocs.filter((d) => d.status === "available").length} available
                  </a>
                </p>
              </div>
            )}
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section id="similar" className="scroll-mt-24 bg-card section-y">
          <div className="container-page">
            <h2 className="text-h2">Similar properties</h2>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((p) => (
                <PropertyCard key={p.id} property={p} areas={areas} />
              ))}
            </div>
          </div>
        </section>
      )}

      <MobileCtaBar>
        <div className="min-w-0 flex-1">
          {sold ? (
            <p className="font-semibold text-muted-foreground">Sold</p>
          ) : (
            <Price idr={property.priceIdr} period={property.pricePeriod} className="[&_p:first-child]:text-base" />
          )}
        </div>
        <Button asChild size="xl" className="h-11 px-5">
          <a href="#inquire">{sold ? "Ask" : "Viewing"}</a>
        </Button>
        <Button asChild size="icon-lg" variant="outline" className="size-11" aria-label="WhatsApp">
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
    <div className="container-page pt-8" aria-hidden="true">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="mt-4 aspect-[4/3] w-full md:aspect-auto md:h-[min(68vh,620px)]" />
      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
        <Skeleton className="hidden h-72 rounded-xl lg:col-span-4 lg:block" />
      </div>
    </div>
  );
}
