import type { Metadata } from "next";
import { Suspense } from "react";
import { ArrowUpRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/site/page-hero";
import { InquiryForm } from "@/components/site/inquiry-form";
import { WhatsAppIcon } from "@/components/site/icons";
import { LocalTime } from "@/components/site/local-time";
import { Reveal } from "@/components/motion";
import { getSettings } from "@/lib/data";
import { whatsappLink } from "@/lib/whatsapp";
import type { InquiryIntent } from "@/lib/types";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "WhatsApp, email or visit our Lovina office. We usually reply within 2 hours, 08:00-20:00 Bali time.",
  alternates: { canonical: "/contact" },
};

const INTENTS: InquiryIntent[] = ["viewing", "legal_docs", "negotiate", "general"];

/** "6281234567890" -> "+62 812 3456 7890" for display only. */
function formatPhone(digits: string) {
  if (!digits.startsWith("62") || digits.length < 10) return `+${digits}`;
  const rest = digits.slice(2);
  return `+${digits.slice(0, 2)} ${rest.slice(0, 3)} ${rest.slice(3, 7)} ${rest.slice(7)}`.trim();
}

export default async function ContactPage({ searchParams }: PageProps<"/contact">) {
  const settings = await getSettings();
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}`;

  return (
    <>
      <PageHero
        title="Talk to a real person"
        intro="WhatsApp is the quickest. Prefer email or a call at a set time? Use the form and tell us when suits you."
      />

      <section className="pb-24 md:pb-32">
        <div className="container-page grid gap-16 lg:grid-cols-12 lg:gap-8">
          <aside className="lg:col-span-5">
            <div className="lg:sticky lg:top-32">
              <div className="rounded-3xl bg-surface-dark p-8 text-background md:p-10">
                <h2 className="text-h3">WhatsApp</h2>
                <p className="mt-2 text-body text-background/70">{settings.responsePromise}.</p>
                <p className="mt-10 text-price">{formatPhone(settings.whatsapp)}</p>
                <Button asChild size="xl" variant="light" className="mt-6 w-full sm:w-auto">
                  <a href={whatsappLink(settings.whatsapp, "Hi Villa Krisna Agung, ")} target="_blank" rel="noopener noreferrer">
                    <WhatsAppIcon className="size-4" /> Open a chat
                  </a>
                </Button>
              </div>

              <Reveal as="dl" stagger={0.08} y={16} className="mt-10 grid">
                <div className="grid gap-1 border-t border-border py-6 sm:grid-cols-3 sm:gap-6">
                  <dt className="text-label">Email</dt>
                  <dd className="sm:col-span-2">
                    <a href={`mailto:${settings.email}`} className="link-draw text-[0.9375rem] break-all text-foreground">
                      {settings.email}
                    </a>
                  </dd>
                </div>
                <div className="grid gap-1 border-t border-border py-6 sm:grid-cols-3 sm:gap-6">
                  <dt className="text-label">Service hours</dt>
                  <dd className="sm:col-span-2">
                    <p className="text-[0.9375rem]">{settings.serviceHours}</p>
                    <LocalTime />
                  </dd>
                </div>
                <div className="grid gap-1 border-y border-border py-6 sm:grid-cols-3 sm:gap-6">
                  <dt className="text-label">Office</dt>
                  <dd className="sm:col-span-2">
                    <p className="text-[0.9375rem]">{settings.address}</p>
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-draw mt-2 inline-flex items-center gap-1 text-sm font-medium text-accent"
                    >
                      Open in Google Maps <ArrowUpRightIcon className="size-4" aria-hidden="true" />
                    </a>
                  </dd>
                </div>
              </Reveal>
            </div>
          </aside>

          <div id="inquire" className="scroll-mt-28 lg:col-span-6 lg:col-start-7">
            <h2 className="text-h2">Send us a message</h2>
            <p className="mt-4 max-w-lg text-body text-muted-foreground">
              Tell us what you&apos;re looking for: budget, area and timing. We&apos;ll reply personally.
            </p>
            <div className="mt-10">
              <Suspense fallback={<ContactForm intent="general" responsePromise={settings.responsePromise} whatsapp={settings.whatsapp} />}>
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
  return <InquiryForm key={intent} source="contact_page" defaultIntent={intent} responsePromise={responsePromise} whatsappNumber={whatsapp} />;
}
