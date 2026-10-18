import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/site/page-hero";
import { FaqBrowser } from "@/components/site/faq-browser";
import { JsonLd } from "@/components/site/json-ld";
import { WhatsAppIcon } from "@/components/site/icons";
import { getGlobalFaqs, getSettings } from "@/lib/data";
import { whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Questions & Answers about Buying and Renting in Bali",
  description: "Ownership, legal checks, taxes, the buying process, long-term rentals and life after you buy — answered plainly.",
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
        eyebrow="Questions & answers"
        title={
          <>
            Everything people <em className="italic">ask us</em>
          </>
        }
        intro="Straight answers about ownership, costs, the process and renting. If yours isn't here, we'll answer it personally."
      />
      <section className="section-y">
        <div className="container-page">
          <FaqBrowser faqs={faqs} />
        </div>
      </section>
      <section className="border-t border-border bg-card">
        <div className="container-page flex flex-col items-start justify-between gap-6 py-12 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-[2rem] leading-tight">Didn&apos;t find your answer?</h2>
            <p className="mt-2 text-muted-foreground">{settings.responsePromise} — {settings.serviceHours}.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="xl">
              <a href={whatsappLink(settings.whatsapp, "Hi, I have a question that isn't in your FAQ:")} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon className="size-4" /> Ask on WhatsApp
              </a>
            </Button>
            <Button asChild size="xl" variant="outline">
              <Link href="/contact">Send a message</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
