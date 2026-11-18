import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { ArrowUpRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/site/page-hero";
import { InquiryForm } from "@/components/site/inquiry-form";
import { WhatsAppIcon } from "@/components/site/icons";
import { Reveal } from "@/components/motion";
import { getPublicProperties, getSettings } from "@/lib/data";
import { formatPhone, whatsappLink } from "@/lib/whatsapp";
import type { InquiryIntent } from "@/lib/types";

export const metadata: Metadata = pageMetadata({
  title: "Arrange a Private Site Visit",
  description:
    "Visit Lovina Sky on the Singaraja–Seririt Main Road in Lovina, opposite Ikan Bakar Tanjung Alam. Request the master plan, floor plans and price list on WhatsApp +62 812-2662-1965.",
  path: "/contact",
});

const INTENTS: InquiryIntent[] = ["viewing", "legal_docs", "negotiate", "general"];

const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Ikan Bakar Tanjung Alam Lovina")}`;

export default async function ContactPage({ searchParams }: PageProps<"/contact">) {
  const [settings, villas] = await Promise.all([getSettings(), getPublicProperties()]);
  const villaOptions = villas.filter((v) => v.status === "published").sort((a, b) => a.sortOrder - b.sortOrder).map((v) => v.title.split(",")[0]);

  return (
    <>
      <PageHero
        title="Arrange a private site visit"
        intro="Visit Lovina Sky to experience the setting, explore available plots, understand view orientation and discuss the villa type that best suits your requirements."
      />

      <section className="pb-24 md:pb-32">
        <div className="container-page grid gap-16 lg:grid-cols-12 lg:gap-8">
          <aside className="lg:col-span-5">
            <div className="lg:sticky lg:top-32">
              <div className="rounded-3xl bg-surface-dark p-8 text-background md:p-10">
                <h2 className="text-h3">WhatsApp</h2>
                <p className="mt-2 text-body text-background/70">Talk to our sales team.</p>
                <p className="mt-10 text-price">{formatPhone(settings.whatsapp)}</p>
                <Button asChild size="xl" variant="light" className="mt-6 w-full sm:w-auto">
                  <a href={whatsappLink(settings.whatsapp, "Hi Lovina Sky, ")} target="_blank" rel="noopener noreferrer">
                    <WhatsAppIcon className="size-4" /> Open a chat
                  </a>
                </Button>
              </div>

              <Reveal as="dl" stagger={0.08} y={16} className="mt-10 grid">
                <div className="grid gap-1 border-t border-border py-6 sm:grid-cols-3 sm:gap-6">
                  <dt className="text-label">Location</dt>
                  <dd className="sm:col-span-2">
                    <p className="text-[0.9375rem]">Singaraja–Seririt Main Road, Lovina, Buleleng, Bali</p>
                    <p className="mt-1 text-sm text-muted-foreground">Directly opposite Ikan Bakar Tanjung Alam</p>
                    <a
                      href={MAPS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-draw mt-2 inline-flex items-center gap-1 text-sm font-medium text-accent"
                    >
                      Open in Google Maps <ArrowUpRightIcon className="size-4" aria-hidden="true" />
                    </a>
                  </dd>
                </div>
                {settings.email && (
                  <div className="grid gap-1 border-t border-border py-6 sm:grid-cols-3 sm:gap-6">
                    <dt className="text-label">Email</dt>
                    <dd className="sm:col-span-2">
                      <a href={`mailto:${settings.email}`} className="link-draw text-[0.9375rem] font-medium text-accent">
                        {settings.email}
                      </a>
                    </dd>
                  </div>
                )}
                <div className="grid gap-1 border-y border-border py-6 sm:grid-cols-3 sm:gap-6">
                  <dt className="text-label">On request</dt>
                  <dd className="text-[0.9375rem] text-pretty sm:col-span-2">
                    Master plan, floor plans, price list, specifications, payment schedule, legal documents and managed-rental illustration.
                  </dd>
                </div>
              </Reveal>
            </div>
          </aside>

          <div id="inquire" className="scroll-mt-28 lg:col-span-6 lg:col-start-7">
            <h2 className="text-h2">Discover the villa that best suits you</h2>
            <p className="mt-4 max-w-lg text-body text-muted-foreground">
              Tell us which villa type interests you and when you would like to visit. Your message opens in WhatsApp, ready to send to our sales team.
            </p>
            <div className="mt-10">
              <Suspense fallback={<ContactForm intent="general" whatsapp={settings.whatsapp} villaOptions={villaOptions} />}>
                <IntentFromQuery searchParams={searchParams} whatsapp={settings.whatsapp} villaOptions={villaOptions} />
              </Suspense>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

async function IntentFromQuery({
  searchParams,
  whatsapp,
  villaOptions,
}: Pick<PageProps<"/contact">, "searchParams"> & { whatsapp: string; villaOptions: string[] }) {
  const { intent } = await searchParams;
  const value = typeof intent === "string" && (INTENTS as string[]).includes(intent) ? (intent as InquiryIntent) : "general";
  return <ContactForm intent={value} whatsapp={whatsapp} villaOptions={villaOptions} />;
}

function ContactForm({ intent, whatsapp, villaOptions }: { intent: InquiryIntent; whatsapp: string; villaOptions: string[] }) {
  return <InquiryForm key={intent} defaultIntent={intent} villaOptions={villaOptions} whatsappNumber={whatsapp} />;
}
