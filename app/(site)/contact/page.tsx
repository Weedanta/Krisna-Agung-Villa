import type { Metadata } from "next";
import { Suspense } from "react";
import { ClockIcon, MailIcon, MapPinIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/site/page-hero";
import { InquiryForm } from "@/components/site/inquiry-form";
import { WhatsAppIcon } from "@/components/site/icons";
import { LocalTime } from "@/components/site/local-time";
import { getSettings } from "@/lib/data";
import { whatsappLink } from "@/lib/whatsapp";
import type { InquiryIntent } from "@/lib/types";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "WhatsApp, email or visit our Lovina office. We usually reply within 2 hours, 08:00–20:00 Bali time.",
  alternates: { canonical: "/contact" },
};

const INTENTS: InquiryIntent[] = ["viewing", "legal_docs", "negotiate", "general"];

export default async function ContactPage({ searchParams }: PageProps<"/contact">) {
  const settings = await getSettings();

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title={
          <>
            Talk to a <em className="italic">real person</em>
          </>
        }
        intro="WhatsApp is the quickest. Prefer email or a call at a set time? Use the form and tell us when suits you."
      />

      <section className="section-y">
        <div className="container-page grid gap-12 lg:grid-cols-12 lg:gap-16">
          <aside className="lg:col-span-4">
            <ul className="grid gap-px overflow-hidden rounded-xl border border-border bg-border">
              <li className="bg-card p-6">
                <p className="text-eyebrow text-primary">WhatsApp</p>
                <p className="mt-2 text-sm text-muted-foreground">{settings.responsePromise}</p>
                <Button asChild size="xl" className="mt-4 w-full">
                  <a href={whatsappLink(settings.whatsapp, "Hi Villa Krisna Agung, ")} target="_blank" rel="noopener noreferrer">
                    <WhatsAppIcon className="size-4" /> +{settings.whatsapp}
                  </a>
                </Button>
              </li>
              <li className="flex gap-4 bg-card p-6">
                <MailIcon className="mt-0.5 size-5 shrink-0 text-accent" strokeWidth={1.5} />
                <div>
                  <p className="text-sm font-semibold">Email</p>
                  <a href={`mailto:${settings.email}`} className="text-sm text-muted-foreground hover:text-primary">
                    {settings.email}
                  </a>
                </div>
              </li>
              <li className="flex gap-4 bg-card p-6">
                <ClockIcon className="mt-0.5 size-5 shrink-0 text-accent" strokeWidth={1.5} />
                <div>
                  <p className="text-sm font-semibold">Service hours</p>
                  <p className="text-sm text-muted-foreground">{settings.serviceHours}</p>
                  <LocalTime />
                </div>
              </li>
              <li className="flex gap-4 bg-card p-6">
                <MapPinIcon className="mt-0.5 size-5 shrink-0 text-accent" strokeWidth={1.5} />
                <div>
                  <p className="text-sm font-semibold">Office</p>
                  <p className="text-sm text-muted-foreground">{settings.address}</p>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-block text-sm font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    Open in Google Maps
                  </a>
                </div>
              </li>
            </ul>
          </aside>

          <div id="inquire" className="scroll-mt-24 lg:col-span-8">
            <h2 className="text-h2">Send us a message</h2>
            <p className="mt-3 text-body text-muted-foreground">Tell us what you&apos;re looking for — budget, area, timing — and we&apos;ll reply personally.</p>
            <div className="mt-8">
              <Suspense
                fallback={
                  <ContactForm intent="general" responsePromise={settings.responsePromise} whatsapp={settings.whatsapp} />
                }
              >
                <IntentFromQuery searchParams={searchParams} responsePromise={settings.responsePromise} whatsapp={settings.whatsapp} />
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
  responsePromise,
  whatsapp,
}: Pick<PageProps<"/contact">, "searchParams"> & { responsePromise: string; whatsapp: string }) {
  const { intent } = await searchParams;
  const value = typeof intent === "string" && (INTENTS as string[]).includes(intent) ? (intent as InquiryIntent) : "general";
  return <ContactForm intent={value} responsePromise={responsePromise} whatsapp={whatsapp} />;
}

function ContactForm({ intent, responsePromise, whatsapp }: { intent: InquiryIntent; responsePromise: string; whatsapp: string }) {
  return (
    <InquiryForm
      key={intent}
      source="contact_page"
      defaultIntent={intent}
      responsePromise={responsePromise}
      whatsappNumber={whatsapp}
    />
  );
}
