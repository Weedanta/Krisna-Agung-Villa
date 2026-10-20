import Image from "next/image";
import Link from "next/link";
import { ArrowUpRightIcon } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { whatsappLink } from "@/lib/whatsapp";
import { photo, PHOTOS } from "@/lib/seed";
import { SplitHeading } from "@/components/motion/split-heading";
import { Logo } from "./logo";
import { NAV } from "./nav";

export function Footer({ settings }: { settings: SiteSettings }) {
  const wa = whatsappLink(settings.whatsapp, "Hi, I'd like to arrange a viewing.");

  return (
    <footer className="grain relative overflow-hidden bg-surface-dark text-background max-lg:[body:has([data-mobile-cta])_&]:pb-20">
      <Image
        src={photo(PHOTOS.oceanSunset, 2000)}
        alt=""
        fill
        sizes="100vw"
        className="-z-10 object-cover opacity-25 mix-blend-luminosity"
      />
      <div className="relative z-[2] container-page pt-24 pb-10 md:pt-36">
        <SplitHeading as="p" className="max-w-5xl text-display">
          Walk through it before you decide anything.
        </SplitHeading>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/contact?intent=viewing"
            className="group inline-flex h-14 items-center justify-center gap-2 rounded-full bg-background px-8 text-base font-medium text-foreground transition-colors hover:bg-card"
          >
            Book a viewing
            <ArrowUpRightIcon className="size-4 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-14 items-center justify-center rounded-full border border-background/30 px-8 text-base transition-colors hover:bg-background/10"
          >
            Message us on WhatsApp
          </a>
        </div>
        <p className="mt-5 text-sm text-background/60">
          On site in North Bali or by video call. {settings.responsePromise}.
        </p>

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
            <a href={`mailto:${settings.email}`} className="link-draw w-fit hover:text-background">
              {settings.email}
            </a>
            <a href={wa} target="_blank" rel="noopener noreferrer" className="link-draw w-fit hover:text-background">
              +{settings.whatsapp}
            </a>
            <p className="text-background/60">{settings.address}</p>
            <p className="text-background/60">{settings.serviceHours}</p>
          </address>
        </div>

        <div className="mt-16 flex flex-col gap-3 text-xs text-background/50 sm:flex-row sm:justify-between">
          <p>
            {settings.companyName}, NIB {settings.nib}. General guidance only, not legal or tax advice.
          </p>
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
