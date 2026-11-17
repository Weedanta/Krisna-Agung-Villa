import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { Reveal, ScaleImage, ScrubText, SplitHeading } from "@/components/motion";
import { getSettings } from "@/lib/data";
import { image } from "@/lib/seed";

export const metadata: Metadata = pageMetadata({
  title: "About the Developer, PT Krisna Agung",
  description:
    "Lovina Sky Villas & Residence is developed by PT Krisna Agung, a property developer based in Singaraja, Bali, building since 2009 and guided by Tri Hita Karana.",
  path: "/about",
});

export default async function AboutPage() {
  const settings = await getSettings();

  const facts: [string, string][] = [
    ["Developer", "PT Krisna Agung"],
    ["Based in", "Singaraja, Bali"],
    ["Building in Bali since", String(settings.foundedYear)],
    ["Guided by", "Tri Hita Karana"],
  ];

  return (
    <>
      <PageHero
        title="About the developer"
        intro={`PT Krisna Agung, building in Bali since ${settings.foundedYear}.`}
        imageUrl={image("developer")}
        imageAlt="The PT Krisna Agung team reviewing the Lovina Sky estate model in their office"
      />

      {/* About the developer (brochure p. 28) */}
      <section className="section-y">
        <div className="container-page grid gap-14 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <ScrubText
              text={`PT Krisna Agung is a property development company based in Singaraja, Bali, with experience dating back to ${settings.foundedYear}.`}
              className="text-h2 text-pretty"
            />
            <Reveal className="mt-10 grid gap-5 text-body text-pretty text-muted-foreground">
              <p>
                Guided by Tri Hita Karana, we value harmony between people and the Divine, among people, and between humanity and nature.
              </p>
              <p>
                The principle of Tri Hita Karana supports our commitment to comfortable and secure communities that respect residents and the
                environment.
              </p>
            </Reveal>
          </div>
          <Reveal as="dl" stagger={0.06} className="self-end border-t border-border lg:col-span-4 lg:col-start-9">
            {facts.map(([label, value]) => (
              <div key={label} className="flex items-baseline justify-between gap-6 border-b border-border py-4">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="text-right font-medium">{value}</dd>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Our commitment (brochure p. 29) */}
      <section className="pb-20 lg:pb-32">
        <div className="container-page grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-8">
          <div className="lg:col-span-5">
            <ScaleImage className="aspect-[4/5] rounded-xl">
              <Image
                src={image("commitment")}
                alt="Lovina Sky team walking the estate with residents"
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
            </ScaleImage>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <p className="text-label">Construction quality · Community · Service</p>
            <SplitHeading as="h2" className="mt-4 text-h1 text-balance">
              Our commitment
            </SplitHeading>
            <Reveal className="mt-8">
              <p className="text-lead text-pretty">Creating the estate and sustaining its long-term appeal.</p>
              <p className="mt-5 text-body text-pretty text-muted-foreground">
                We are committed to transparent communication, construction in accordance with agreed documents and specifications, and an
                estate-management framework designed to support residents&apos; comfort.
              </p>
              <p className="mt-5 text-body text-pretty text-muted-foreground">
                A property&apos;s value depends on more than the building. The surrounding environment, maintenance, security, service quality and
                trust among the developer, owners, operator and local community also matter.
              </p>
              <Link href="/properties" className="mt-8 inline-flex items-center gap-2 text-sm font-medium link-draw">
                Explore the villa types <ArrowRightIcon className="size-4" />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
