import Image from "next/image";
import Link from "next/link";
import { ArrowUpRightIcon } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { formatPhone, whatsappLink } from "@/lib/whatsapp";
import { image } from "@/lib/seed";
import { SplitHeading } from "@/components/motion/split-heading";
import { Logo } from "./logo";
import { NAV } from "./nav";

export function Footer({ settings }: { settings: SiteSettings }) {
  const wa = whatsappLink(settings.whatsapp, "Hi Lovina Sky, I'd like to arrange a private site visit.");
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Ikan Bakar Tanjung Alam Lovina")}`;

  return (
    <footer className="grain relative overflow-hidden bg-surface-dark text-background max-lg:[body:has([data-mobile-cta])_&]:pb-20">
      <Image src={image("entranceSunset")} alt="" fill sizes="100vw" className="-z-10 object-cover opacity-25 mix-blend-luminosity" />
      <div className="relative z-[2] container-page pt-24 pb-10 md:pt-36">
        <SplitHeading as="p" className="max-w-5xl text-display">
          Space to live. Time to enjoy. Value for the future.
        </SplitHeading>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/contact?intent=viewing"
            className="group inline-flex h-14 items-center justify-center gap-2 rounded-full bg-background px-8 text-base font-medium text-foreground transition-colors hover:bg-card"
          >
            Arrange a site visit
            <ArrowUpRightIcon className="size-4 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-14 items-center justify-center rounded-full border border-background/30 px-8 text-base transition-colors hover:bg-background/10"
          >
            WhatsApp {formatPhone(settings.whatsapp)}
          </a>
        </div>

        <div className="mt-24 grid gap-12 border-t border-background/15 pt-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <Logo tone="light" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-background/60">{settings.tagline}</p>
          </div>
          <nav aria-label="Footer" className="md:col-span-3">
            <ul className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm md:grid-cols-1">
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="link-draw text-background/80 hover:text-background">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <address className="grid content-start gap-3 text-sm not-italic text-background/80 md:col-span-5">
            <a href={wa} target="_blank" rel="noopener noreferrer" className="link-draw w-fit hover:text-background">
              WhatsApp {formatPhone(settings.whatsapp)}
            </a>
            {settings.email && (
              <a href={`mailto:${settings.email}`} className="link-draw w-fit hover:text-background">
                {settings.email}
              </a>
            )}
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="link-draw w-fit text-background/60 hover:text-background">
              {settings.address}
            </a>
          </address>
        </div>

        <div className="mt-16 flex flex-col gap-3 text-xs text-background/50 sm:flex-row sm:justify-between">
          <p>Developed by PT Krisna Agung, building in Bali since {settings.foundedYear}.</p>
          <div className="flex gap-6">
            <Link href="/privacy" className="hover:text-background">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-background">
              Terms
            </Link>
            <Link href="/admin" className="hover:text-background">
              Team
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
