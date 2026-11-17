import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, ArrowUpRightIcon } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { Reveal, ScaleImage, SplitHeading } from "@/components/motion";
import { getSettings } from "@/lib/data";
import { image } from "@/lib/seed";
import { whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = pageMetadata({
  title: "How to Buy a Villa at Lovina Sky",
  description:
    "The purchase process at Lovina Sky, from choosing your villa type and unit to reservation, payment schedule, construction and handover. Request the price list on WhatsApp.",
  path: "/how-to-buy",
});

// The Purchase Process (brochure p. 27).
const STEPS = [
  "Select the preferred villa type and unit.",
  "Review the price list, specifications and legal documents.",
  "Sign the reservation and transaction documents.",
  "Pay according to the agreed schedule.",
  "Follow construction progress through to handover.",
];

// What the sales team can provide (brochure p. 30).
const DOCUMENTS = [
  "Master plan",
  "Floor plans",
  "Price list",
  "Specifications",
  "Payment schedule",
  "Legal documents",
  "Managed-rental illustration",
];

export default async function HowToBuyPage() {
  const settings = await getSettings();
  const wa = whatsappLink(settings.whatsapp, "Hi Lovina Sky, I'd like to receive the price list and payment schedule.");

  return (
    <>
      <PageHero
        title="The purchase process"
        intro="Clear guidance from villa selection to handover."
        imageUrl={image("purchaseProcess")}
        imageAlt="Lovina Sky sales team presenting the estate model and floor plans to buyers"
      />

      <section className="section-y">
        <div className="container-page grid gap-14 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="text-lead text-pretty">
                Our sales team will explain available units, plot status, specifications, pricing, payment options, transaction documents, the
                construction programme and the handover process.
              </p>
            </Reveal>
          </div>

          <Reveal as="ol" stagger={0.08} className="border-t border-border lg:col-span-6 lg:col-start-7">
            {STEPS.map((step, i) => (
              <li key={step} className="grid grid-cols-[3rem_minmax(0,1fr)] items-baseline gap-4 border-b border-border py-6">
                <span className="text-h3 font-light text-muted-foreground tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-lead text-pretty">{step}</span>
              </li>
            ))}
          </Reveal>
        </div>

        <div className="container-page mt-14 lg:grid lg:grid-cols-12">
          <Reveal className="rounded-xl bg-secondary px-6 py-6 md:px-8 lg:col-span-6 lg:col-start-7">
            <p className="text-label">Ownership and documentation</p>
            <p className="mt-3 text-body text-pretty text-muted-foreground">
              The ownership structure and documentation will depend on the buyer&apos;s legal status, land status, permits and applicable Indonesian
              law. Buyers should obtain independent legal and tax advice.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="grain section-y bg-surface-dark text-background">
        <div className="relative z-[2] container-page grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-8">
          <div className="lg:col-span-5">
            <ScaleImage className="aspect-[4/5] rounded-xl">
              <Image
                src={image("arunaPool")}
                alt="Aruna villa with a glass façade and private pool"
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
            </ScaleImage>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <SplitHeading as="h2" className="text-h1 text-balance">
              Request the details
            </SplitHeading>
            <p className="mt-6 max-w-xl text-body text-pretty text-background/75">
              Contact our sales team to request the documents you need to choose your villa.
            </p>
            <Reveal as="ul" stagger={0.06} className="mt-10 grid border-t border-background/15 sm:grid-cols-2 sm:gap-x-8">
              {DOCUMENTS.map((d) => (
                <li key={d} className="border-b border-background/15 py-4">
                  {d}
                </li>
              ))}
            </Reveal>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex h-14 items-center justify-center gap-2 rounded-full bg-background px-8 text-base font-medium text-foreground transition-colors hover:bg-card"
              >
                Ask on WhatsApp
                <ArrowUpRightIcon className="size-4" />
              </a>
              <Link
                href="/contact?intent=viewing"
                className="inline-flex h-14 items-center justify-center gap-2 rounded-full border border-background/30 px-8 text-base transition-colors hover:bg-background/10"
              >
                Arrange a site visit <ArrowRightIcon className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
