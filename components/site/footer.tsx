import Link from "next/link";
import { ClockIcon, MailIcon, MapPinIcon } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { whatsappLink } from "@/lib/whatsapp";
import { Logo } from "./logo";
import { NAV } from "./nav";
import { WhatsAppIcon } from "./icons";

export function Footer({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="bg-surface-dark text-background/80 max-lg:[body:has([data-mobile-cta])_&]:pb-20">
      <div className="container-page grid gap-12 py-16 md:grid-cols-12 lg:py-20">
        <div className="md:col-span-5">
          <Logo tone="light" />
          <p className="mt-6 max-w-sm text-sm leading-relaxed">
            {settings.tagline} Every listing shows ownership, legal status, drive times and total costs before you ask.
          </p>
          <p className="mt-6 text-xs tracking-wide text-background/60">
            Business registration (NIB) {settings.nib} · Since {settings.foundedYear}
          </p>
        </div>

        <nav aria-label="Footer" className="md:col-span-3">
          <p className="text-eyebrow text-brass">Explore</p>
          <ul className="mt-5 space-y-3 text-sm">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="transition-colors hover:text-background">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-4">
          <p className="text-eyebrow text-brass">Talk to us</p>
          <ul className="mt-5 space-y-4 text-sm">
            <li>
              <a
                href={whatsappLink(settings.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 transition-colors hover:text-background"
              >
                <WhatsAppIcon className="size-4 text-brass" /> WhatsApp · {settings.responsePromise.toLowerCase()}
              </a>
            </li>
            <li>
              <a href={`mailto:${settings.email}`} className="inline-flex items-center gap-3 transition-colors hover:text-background">
                <MailIcon className="size-4 text-brass" strokeWidth={1.5} /> {settings.email}
              </a>
            </li>
            <li className="flex items-start gap-3">
              <ClockIcon className="mt-0.5 size-4 shrink-0 text-brass" strokeWidth={1.5} /> {settings.serviceHours}
            </li>
            <li className="flex items-start gap-3">
              <MapPinIcon className="mt-0.5 size-4 shrink-0 text-brass" strokeWidth={1.5} /> {settings.address}
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-background/10">
        <div className="container-page flex flex-col gap-3 py-6 text-xs text-background/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {settings.companyName}. Information on this site is general guidance, not legal or tax advice.</p>
          <div className="flex gap-6">
            <Link href="/privacy" className="hover:text-background">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-background">
              Terms
            </Link>
            <Link href="/admin" className="hover:text-background">
              Team login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
