import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, InfoIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/site/page-hero";
import { FaqAccordion } from "@/components/site/faq-accordion";
import { JsonLd } from "@/components/site/json-ld";
import { Reveal, SplitHeading, StackCards } from "@/components/motion";
import { getGlobalFaqs } from "@/lib/data";
import { photo, PHOTOS } from "@/lib/seed";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "How to Buy Property in Bali as a Foreigner",
  description:
    "Freehold, leasehold, PT PMA or Hak Pakai: which route fits you, what it costs and how long it takes, from the first call to the keys.",
  alternates: { canonical: "/how-to-buy" },
};

const STEPS = [
  {
    title: "Introductory call",
    duration: "20 minutes",
    text: "We talk about your budget, how you'll use the property (home, holiday villa, rental business) and which ownership route suits that. You leave with a shortlist and a cost estimate.",
    image: PHOTOS.modernLiving,
  },
  {
    title: "Viewings",
    duration: "1 to 2 weeks",
    text: "On site in North Bali or by live video call in your time zone. We show the road access, the neighbours and the things photos don't, then share copies of the documents.",
    image: PHOTOS.palmVillaPool,
  },
  {
    title: "Independent due diligence",
    duration: "1 to 2 weeks",
    text: "Your notary (PPAT) checks the certificate at the land office (BPN), the zoning (KKPR), building permit (PBG) and that taxes are paid. We recommend an independent lawyer for leaseholds and company purchases.",
    image: PHOTOS.timberHouse,
  },
  {
    title: "Offer and deposit",
    duration: "A few days",
    text: "A written offer, then a binding agreement (PPJB) with a deposit, typically 10 to 30%, held under the notary's supervision.",
    image: PHOTOS.brightLiving,
  },
  {
    title: "Signing before the notary",
    duration: "1 to 3 weeks",
    text: "The deed of sale (AJB) or the notarised lease is signed, the balance paid and taxes settled. You can sign in person or through a notarised power of attorney from abroad.",
    image: PHOTOS.bohoLiving,
  },
  {
    title: "Handover and after-care",
    duration: "Ongoing",
    text: "Keys, utilities and staff are transferred. If you'll be away, we introduce property managers who handle maintenance and bookings.",
    image: PHOTOS.tropicalResortPool,
  },
];

const ROUTES = [
  {
    name: "Leasehold",
    detail: "A notarised lease in your own name",
    who: "Anyone, including foreigners",
    term: "Typically 20 to 30 years, often with an extension option",
    good: "Simplest and most affordable route; lease in your own name",
    watch: "Fix the extension price in the agreement before you sign",
  },
  {
    name: "PT PMA company",
    detail: "Your own Indonesian company holds HGB title",
    who: "Foreigners via their own Indonesian company",
    term: "HGB up to 30 years, renewable (20 + 30)",
    good: "Suits rental businesses; can hold several properties",
    watch: "Minimum investment rules, yearly reporting and accounting costs",
  },
  {
    name: "Hak Pakai",
    detail: "Right to use",
    who: "Foreigners with a KITAS / KITAP residence permit",
    term: "Up to 30 years, extendable",
    good: "Your own title for a home you live in",
    watch: "Residential use only; minimum price thresholds apply",
  },
  {
    name: "Freehold",
    detail: "Hak Milik / SHM",
    who: "Indonesian citizens only",
    term: "Permanent",
    good: "The strongest title",
    watch: "Never use a nominee (someone holding it 'for you'). It is not legally protected.",
  },
];

const ROUTE_COLUMNS = [
  { key: "who", label: "Who can hold it" },
  { key: "term", label: "Term" },
  { key: "good", label: "Why people choose it" },
  { key: "watch", label: "What to watch" },
] as const;

const COSTS = [
  { item: "Buyer's acquisition tax (BPHTB)", value: "5%", note: "of the transaction value" },
  { item: "Notary / PPAT fees", value: "About 1%", note: "of the transaction value" },
  { item: "Independent legal due diligence", value: "IDR 15 to 30 m", note: "one-off" },
  { item: "PT PMA set-up, if chosen", value: "IDR 25 to 50 m", note: "plus yearly reporting" },
  { item: "Land and building tax (PBB)", value: "0.1 to 0.3%", note: "of the official value, each year" },
  { item: "Running costs for a 3-bed villa", value: "IDR 5 to 15 m", note: "a month: staff, pool, garden, utilities" },
];

const DOCUMENTS = [
  "Passport (and KITAS/KITAP if you have one)",
  "Tax number (NPWP). We help you apply.",
  "Proof of funds from your bank",
  "Notarised power of attorney if you'll sign remotely",
  "For a PT PMA: company deed and NIB business licence",
];

export default async function HowToBuyPage() {
  const faqs = (await getGlobalFaqs()).filter((f) => f.category === "ownership_legal" || f.category === "process" || f.category === "costs_tax");

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "HowTo",
          name: "How to buy property in Bali as a foreigner",
          totalTime: "P8W",
          step: STEPS.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.title, text: s.text })),
        }}
      />
      <PageHero
        title="How foreigners buy a villa in Bali"
        intro="Foreigners can't hold freehold title in Indonesia, but there are clear, legal ways to own a villa here. This guide explains each route, what it costs and how long it takes."
        imageUrl={photo(PHOTOS.livingKitchen, 2000)}
        imageAlt="Open living room and kitchen in a Bali villa"
      />

      <div className="border-b border-border">
        <p className="container-page flex items-start gap-3 py-5 text-sm text-muted-foreground">
          <InfoIcon className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          General guidance, reviewed with our partner notary. Regulations change, so your own notary and lawyer confirm what applies to your
          purchase.
        </p>
      </div>

      {/* The process (Q10): cards stack while scrolling */}
      <section className="section-y">
        <div className="container-page">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <SplitHeading as="h2" className="text-h2 text-balance lg:col-span-8">
              From the first call to the keys in about four to eight weeks
            </SplitHeading>
            <p className="max-w-sm text-lead text-muted-foreground lg:col-span-4 lg:justify-self-end">
              Each stage has its own checks. Setting up a PT PMA company adds roughly four weeks.
            </p>
          </div>

          <StackCards top={112} className="mt-14 md:mt-20">
            {STEPS.map((s, i) => {
              const dark = i === STEPS.length - 1;
              return (
                <article
                  key={s.title}
                  className={cn(
                    "grid overflow-hidden rounded-3xl md:min-h-[30rem] md:grid-cols-12",
                    dark ? "bg-surface-dark text-background" : "bg-card shadow-soft",
                  )}
                >
                  <div className="flex flex-col justify-between gap-10 p-7 md:col-span-7 md:p-12">
                    <h3 className="text-h2 text-balance">{s.title}</h3>
                    <div>
                      <p className={cn("text-label", dark && "text-background/60")}>Typical time</p>
                      <p className="mt-1 text-price">{s.duration}</p>
                      <p className={cn("mt-5 max-w-[52ch] text-body", dark ? "text-background/75" : "text-muted-foreground")}>{s.text}</p>
                    </div>
                  </div>
                  <div className="relative min-h-56 md:col-span-5 md:min-h-0">
                    <Image src={photo(s.image, 1000)} alt="" fill sizes="(min-width: 768px) 38vw, 100vw" className="object-cover" />
                  </div>
                </article>
              );
            })}
          </StackCards>
        </div>
      </section>

      {/* Ownership routes (Q3): one comparison, read across */}
      <section id="ownership" className="section-y scroll-mt-24 bg-secondary">
        <div className="container-page">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <SplitHeading as="h2" className="text-h2 text-balance lg:col-span-7">
              Four legal ways to hold property in Bali
            </SplitHeading>
            <p className="max-w-sm text-lead text-muted-foreground lg:col-span-4 lg:col-start-9">Every listing on this site states which of these applies.</p>
          </div>

          <div className="mt-14 md:mt-20">
            <div aria-hidden="true" className="hidden grid-cols-12 gap-x-8 pb-4 text-label lg:grid">
              <span className="col-span-3">Route</span>
              <span className="col-span-9 grid grid-cols-4 gap-x-8">
                {ROUTE_COLUMNS.map((c) => (
                  <span key={c.key}>{c.label}</span>
                ))}
              </span>
            </div>
            <Reveal stagger={0.08} y={24}>
              {ROUTES.map((r) => (
                <article key={r.name} className="grid gap-x-8 gap-y-6 border-t border-foreground/15 py-8 lg:grid-cols-12 lg:py-10">
                  <div className="lg:col-span-3">
                    <h3 className="text-h3">{r.name}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{r.detail}</p>
                  </div>
                  <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:col-span-9 lg:grid-cols-4">
                    {ROUTE_COLUMNS.map((c) => (
                      <div key={c.key}>
                        <dt className="text-label lg:sr-only">{c.label}</dt>
                        <dd className={cn("mt-1 text-[0.9375rem] leading-relaxed lg:mt-0", c.key === "who" ? "font-medium text-foreground" : "text-foreground/75")}>
                          {r[c.key]}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </article>
              ))}
            </Reveal>
          </div>
        </div>
      </section>

      {/* Costs (Q7) */}
      <section id="costs" className="section-y scroll-mt-24">
        <div className="container-page grid gap-14 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-32">
              <SplitHeading as="h2" className="text-h2 text-balance">
                What to add to the price
              </SplitHeading>
              <p className="mt-5 text-lead text-muted-foreground">
                A rough guide for a freehold or HGB purchase. Leaseholds have no BPHTB but similar notary costs.
              </p>
              <div className="mt-12 border-t border-border pt-6">
                <p className="text-display leading-none">0%</p>
                <p className="mt-3 max-w-xs text-body text-muted-foreground">
                  agency fee for buyers. Our commission is paid by the seller.
                </p>
              </div>
            </div>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">Typical costs on top of the purchase price</caption>
              <thead className="sr-only">
                <tr>
                  <th scope="col">Cost</th>
                  <th scope="col">Typical amount</th>
                </tr>
              </thead>
              <tbody>
                {COSTS.map((c) => (
                  <tr key={c.item} className="border-t border-border last:border-b">
                    <th scope="row" className="py-6 pr-6 align-top text-[0.9375rem] font-normal text-foreground/80 md:py-8">
                      {c.item}
                    </th>
                    <td className="py-6 text-right align-top md:py-8">
                      <span className="block text-h3 whitespace-nowrap tabular-nums">{c.value}</span>
                      <span className="mt-1 block text-sm text-muted-foreground">{c.note}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Documents */}
      <section className="section-y-tight bg-card">
        <div className="container-page grid items-center gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl lg:col-span-5 lg:aspect-[4/5]">
            <Image src={photo(PHOTOS.jungleBalcony, 1200)} alt="" fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <SplitHeading as="h2" className="text-h2">
              What you&apos;ll need
            </SplitHeading>
            <p className="mt-5 max-w-md text-body text-muted-foreground">Have these ready before the offer and the notary appointment, and the rest moves quickly.</p>
            <Reveal as="ul" stagger={0.06} y={16} className="mt-10 border-t border-border">
              {DOCUMENTS.map((d) => (
                <li key={d} className="flex items-baseline gap-4 border-b border-border py-5 text-body">
                  <span aria-hidden="true" className="size-1.5 shrink-0 translate-y-[-0.15em] rounded-full bg-accent" />
                  {d}
                </li>
              ))}
            </Reveal>
          </div>
        </div>
      </section>

      {/* Related questions + contact */}
      <section className="section-y">
        <div className="container-page grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <SplitHeading as="h2" className="text-h2">
              Still unsure?
            </SplitHeading>
            <p className="mt-5 max-w-sm text-lead text-muted-foreground">The questions buyers ask us most about ownership, costs and the process.</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Button asChild size="xl">
                <Link href="/contact">
                  Book a free call <ArrowRightIcon />
                </Link>
              </Button>
              <Button asChild size="xl" variant="outline">
                <Link href="/faq">All questions</Link>
              </Button>
            </div>
          </div>
          <div className="lg:col-span-8">
            <FaqAccordion faqs={faqs} />
          </div>
        </div>
      </section>
    </>
  );
}
