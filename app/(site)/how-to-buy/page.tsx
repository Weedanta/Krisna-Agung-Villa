import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangleIcon, ArrowRightIcon, CheckIcon, FileTextIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/site/page-hero";
import { SectionHeading } from "@/components/site/section-heading";
import { FaqAccordion } from "@/components/site/faq-accordion";
import { JsonLd } from "@/components/site/json-ld";
import { getGlobalFaqs } from "@/lib/data";
import { photo, PHOTOS } from "@/lib/seed";

export const metadata: Metadata = {
  title: "How to Buy Property in Bali as a Foreigner",
  description:
    "Freehold, leasehold, PT PMA or Hak Pakai — which route fits you, what it costs and how long it takes, step by step.",
  alternates: { canonical: "/how-to-buy" },
};

const STEPS = [
  {
    title: "Introductory call",
    duration: "20 minutes",
    text: "We talk about your budget, how you'll use the property (home, holiday villa, rental business) and which ownership route suits that. You leave with a shortlist and a cost estimate.",
  },
  {
    title: "Viewings",
    duration: "1–2 weeks",
    text: "On site in North Bali or by live video call in your time zone. We show the road access, the neighbours and the things photos don't — then share copies of the documents.",
  },
  {
    title: "Independent due diligence",
    duration: "1–2 weeks",
    text: "Your notary (PPAT) checks the certificate at the land office (BPN), the zoning (KKPR), building permit (PBG) and that taxes are paid. We recommend an independent lawyer for leaseholds and company purchases.",
  },
  {
    title: "Offer and deposit",
    duration: "A few days",
    text: "A written offer, then a binding agreement (PPJB) with a deposit — typically 10–30% — held under the notary's supervision.",
  },
  {
    title: "Signing before the notary",
    duration: "1–3 weeks",
    text: "The deed of sale (AJB) or the notarised lease is signed, the balance paid and taxes settled. You can sign in person or through a notarised power of attorney from abroad.",
  },
  {
    title: "Handover and after-care",
    duration: "Ongoing",
    text: "Keys, utilities and staff are transferred. If you'll be away, we introduce property managers who handle maintenance and bookings.",
  },
];

const ROUTES = [
  {
    name: "Leasehold",
    who: "Anyone, including foreigners",
    term: "Typically 20–30 years, often with an extension option",
    good: "Simplest and most affordable route; lease in your own name",
    watch: "Fix the extension price in the agreement before you sign",
  },
  {
    name: "PT PMA (company) → HGB",
    who: "Foreigners via their own Indonesian company",
    term: "HGB up to 30 years, renewable (20 + 30)",
    good: "Suits rental businesses; can hold several properties",
    watch: "Minimum investment rules, yearly reporting and accounting costs",
  },
  {
    name: "Hak Pakai (right to use)",
    who: "Foreigners with a KITAS / KITAP residence permit",
    term: "Up to 30 years, extendable",
    good: "Your own title for a home you live in",
    watch: "Residential use only; minimum price thresholds apply",
  },
  {
    name: "Freehold (Hak Milik / SHM)",
    who: "Indonesian citizens only",
    term: "Permanent",
    good: "The strongest title",
    watch: "Never use a nominee (someone holding it 'for you') — it is not legally protected",
  },
];

const DOCUMENTS = [
  "Passport (and KITAS/KITAP if you have one)",
  "Tax number (NPWP) — we help you apply",
  "Proof of funds from your bank",
  "Notarised power of attorney if you'll sign remotely",
  "For a PT PMA: company deed, NIB business licence",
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
        eyebrow="How to buy"
        title={
          <>
            Buying in Bali, <em className="italic">made clear</em>
          </>
        }
        intro="Foreigners can't hold freehold title in Indonesia — but there are clear, legal ways to own a villa here. This guide explains each route, what it costs and how long it takes."
        imageUrl={photo(PHOTOS.livingKitchen, 2000)}
        imageAlt="Open living room and kitchen in a Bali villa"
      />

      <section className="border-b border-border bg-card">
        <div className="container-page flex items-start gap-3 py-5 text-sm text-muted-foreground">
          <AlertTriangleIcon className="mt-0.5 size-4 shrink-0 text-warning" />
          <p>
            General guidance, reviewed with our partner notary. Regulations change — your own notary and lawyer confirm what applies to your
            purchase.
          </p>
        </div>
      </section>

      {/* Steps — Q10 */}
      <section className="section-y">
        <div className="container-page">
          <SectionHeading eyebrow="The process" title="Six steps, about 4 to 8 weeks" intro="From the first call to the keys. Setting up a PT PMA adds roughly four weeks." />
          <ol className="relative mt-14 grid gap-10 border-l border-border pl-8 md:pl-12">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative">
                <span className="absolute top-0 -left-[calc(2rem+1px)] grid size-9 -translate-x-1/2 place-items-center rounded-full border border-brass bg-background font-display text-lg text-primary md:-left-[calc(3rem+1px)]">
                  {i + 1}
                </span>
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <h3 className="font-display text-[1.9rem] leading-tight">{s.title}</h3>
                  <span className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">{s.duration}</span>
                </div>
                <p className="mt-2 max-w-[68ch] text-body text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Ownership routes — Q3 */}
      <section id="ownership" className="grain section-y scroll-mt-24 bg-secondary">
        <div className="container-page">
          <SectionHeading eyebrow="Ownership" title="Which route fits you?" intro="Every listing on this site states which of these applies." />
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {ROUTES.map((r) => (
              <article key={r.name} className="rounded-xl bg-card p-7">
                <h3 className="font-display text-[1.9rem] leading-tight">{r.name}</h3>
                <dl className="mt-5 grid gap-4 text-sm">
                  <div>
                    <dt className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">Who can hold it</dt>
                    <dd className="mt-1 font-medium">{r.who}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">Term</dt>
                    <dd className="mt-1">{r.term}</dd>
                  </div>
                  <div className="flex gap-2">
                    <CheckIcon className="mt-0.5 size-4 shrink-0 text-success" />
                    <dd>{r.good}</dd>
                  </div>
                  <div className="flex gap-2">
                    <AlertTriangleIcon className="mt-0.5 size-4 shrink-0 text-warning" />
                    <dd>{r.watch}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Costs — Q7 */}
      <section id="costs" className="section-y scroll-mt-24">
        <div className="container-page grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="Costs" title="What to add to the price" intro="Rough guide for a freehold or HGB purchase. Leaseholds have no BPHTB but similar notary costs." />
          </div>
          <div className="lg:col-span-7">
            <table className="w-full overflow-hidden rounded-lg border border-border bg-card text-sm">
              <tbody className="divide-y divide-border">
                {[
                  ["Buyer's acquisition tax (BPHTB)", "5% of the transaction value"],
                  ["Notary / PPAT fees", "≈ 1%"],
                  ["Independent legal due diligence", "IDR 15–30 m"],
                  ["PT PMA set-up (if chosen)", "IDR 25–50 m, plus yearly reporting"],
                  ["Land & building tax (PBB), yearly", "0.1–0.3% of the official value"],
                  ["Running costs, monthly (3-bed villa)", "IDR 5–15 m: staff, pool, garden, utilities"],
                ].map(([k, v]) => (
                  <tr key={k}>
                    <th scope="row" className="px-5 py-4 text-left font-medium">
                      {k}
                    </th>
                    <td className="px-5 py-4 text-right text-muted-foreground">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-xs text-muted-foreground">Our commission is paid by the seller — buyers pay no agency fee.</p>
          </div>
        </div>
      </section>

      {/* Documents */}
      <section className="section-y bg-card">
        <div className="container-page grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="Preparation" title="What you'll need" />
          </div>
          <ul className="grid gap-3 lg:col-span-7">
            {DOCUMENTS.map((d) => (
              <li key={d} className="flex items-start gap-3 rounded-lg border border-border bg-background px-5 py-4 text-sm">
                <FileTextIcon className="mt-0.5 size-4 shrink-0 text-accent" strokeWidth={1.75} /> {d}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section-y">
        <div className="container-page grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading eyebrow="Questions" title="Still unsure?" intro="The questions buyers ask us most about ownership, costs and the process." />
            <Button asChild size="xl" className="mt-8">
              <Link href="/contact">
                Book a free call <ArrowRightIcon />
              </Link>
            </Button>
          </div>
          <div className="lg:col-span-8">
            <FaqAccordion faqs={faqs} />
          </div>
        </div>
      </section>
    </>
  );
}
