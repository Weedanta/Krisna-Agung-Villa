import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/site/page-hero";
import { FaqBrowser } from "@/components/site/faq-browser";
import { JsonLd } from "@/components/site/json-ld";
import { WhatsAppIcon } from "@/components/site/icons";
import { SplitHeading } from "@/components/motion";
import { getGlobalFaqs, getSettings } from "@/lib/data";
import { photo, PHOTOS } from "@/lib/seed";
import { whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Questions and Answers about Buying and Renting in Bali",
  description: "Ownership, legal checks, taxes, the buying process, long-term rentals and life after you buy, answered plainly.",
  alternates: { canonical: "/faq" },
};

export default async function FaqPage() {
  const [faqs, settings] = await Promise.all([getGlobalFaqs(), getSettings()]);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
        }}
      />
      <PageHero
        title="What buyers and renters ask us"
        intro="Straight answers about ownership, costs, the process and renting. If yours isn't here, we'll answer it personally."
      />

      <section className="pb-24 md:pb-32">
        <div className="container-page">
          <FaqBrowser faqs={faqs} />
        </div>
      </section>

      <section className="relative isolate overflow-hidden bg-surface-dark text-background">
        <div className="absolute inset-0 -z-10">
          <Image src={photo(PHOTOS.oceanSunset, 2000)} alt="" fill sizes="100vw" className="object-cover opacity-60" />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(110%_90%_at_15%_100%,rgb(22_20_18/0.92),rgb(22_20_18/0.55)_55%,rgb(22_20_18/0.3))]"
        />
        <div className="container-page grid gap-10 py-24 md:py-32 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SplitHeading as="h2" className="text-h1 text-balance">
              Didn&apos;t find your answer?
            </SplitHeading>
            <p className="mt-6 max-w-lg text-lead text-background/80">
              {settings.responsePromise}, {settings.serviceHours}. Ask in your own words and a person on our team replies.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
            <Button asChild size="xl" variant="light">
              <a href={whatsappLink(settings.whatsapp, "Hi, I have a question that isn't in your FAQ:")} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon className="size-4" /> Ask on WhatsApp
              </a>
            </Button>
            <Button asChild size="xl" variant="outline-light">
              <Link href="/contact">Send a message</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
