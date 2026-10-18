import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BadgeCheckIcon, HandshakeIcon, ScaleIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/site/page-hero";
import { Eyebrow, SectionHeading } from "@/components/site/section-heading";
import { getAreas, getSettings } from "@/lib/data";
import { photo, PHOTOS } from "@/lib/seed";

export const metadata: Metadata = {
  title: "About Us",
  description: "A small, local team in Lovina helping families and investors find villas and land in North Bali since 2014.",
  alternates: { canonical: "/about" },
};

// Placeholder team — replace names, roles and portraits with the real team (PRD Q12: faces build trust).
const TEAM = [
  { name: "Krisna Agung", role: "Founder · Buyer advisor", languages: "English, Bahasa Indonesia", photo: PHOTOS.jungleBalcony },
  { name: "Made Sari", role: "Legal & documents", languages: "English, Bahasa Indonesia", photo: PHOTOS.stoneBathroom },
  { name: "Ketut Wira", role: "Viewings & after-care", languages: "English, Dutch, Bahasa Indonesia", photo: PHOTOS.timberLodgePool },
];

const PROMISES = [
  {
    icon: ScaleIcon,
    title: "The hard answers first",
    text: "Ownership route, legal status and total costs are on every listing — before you fall in love with the view.",
  },
  {
    icon: BadgeCheckIcon,
    title: "Independent checks, always",
    text: "We insist a notary verifies every certificate and permit before any deposit is paid, even when it slows a sale down.",
  },
  {
    icon: HandshakeIcon,
    title: "No fee for buyers",
    text: "Our commission comes from the seller. You'll never be asked for an agency fee on a purchase.",
  },
];

export default async function AboutPage() {
  const [settings, areas] = await Promise.all([getSettings(), getAreas()]);
  const years = 2026 - settings.foundedYear;

  return (
    <>
      <PageHero
        eyebrow="About us"
        title={
          <>
            Local people, <em className="italic">honest</em> answers
          </>
        }
        intro={`For ${years} years we've helped families and investors from Europe, Australia and across Indonesia find homes in North Bali.`}
        imageUrl={photo(PHOTOS.oceanDeck, 2000)}
        imageAlt="Terrace with sea view in Lovina"
      />

      <section className="section-y">
        <div className="container-page grid items-center gap-12 md:grid-cols-2 lg:gap-20">
          <div>
            <Eyebrow>Our story</Eyebrow>
            <h2 className="mt-5 text-h2 text-balance">We started because buyers kept asking the same questions — and getting vague answers</h2>
            <div className="mt-6 space-y-4 text-body text-muted-foreground">
              <p>
                {settings.companyName} began in Lovina in {settings.foundedYear}, helping friends of friends find a quiet place by the sea. Most of them
                asked the same things: can I actually own this? Are the papers real? What will it cost in the end?
              </p>
              <p>
                Those questions shaped how we work. We show ownership, legal status, drive times and costs on every listing, and we would rather
                lose a sale than see someone buy the wrong property.
              </p>
            </div>
          </div>
          <div className="arch relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden">
            <Image src={photo(PHOTOS.templeMountains, 1200)} alt="Lake and mountains in the North Bali highlands" fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
          </div>
        </div>
      </section>

      <section className="grain section-y bg-secondary">
        <div className="container-page">
          <SectionHeading eyebrow="Our promise" title="Three things we won't compromise on" align="center" className="mx-auto" />
          <ul className="mt-12 grid gap-6 md:grid-cols-3">
            {PROMISES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="rounded-xl bg-card p-8">
                <Icon className="size-8 text-accent" strokeWidth={1.25} />
                <h3 className="mt-5 font-display text-[1.9rem] leading-tight">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section-y">
        <div className="container-page">
          <SectionHeading eyebrow="The team" title="Who you'll talk to" intro="The same three people from the first call to the handover." />
          <ul className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {TEAM.map((m) => (
              <li key={m.name}>
                <div className="arch relative aspect-[4/5] overflow-hidden bg-secondary">
                  <Image src={photo(m.photo, 900)} alt={`Portrait placeholder for ${m.name}`} fill sizes="(min-width: 1024px) 30vw, 50vw" className="object-cover" />
                </div>
                <h3 className="mt-5 font-display text-[1.9rem] leading-none">{m.name}</h3>
                <p className="mt-2 text-sm font-semibold text-primary">{m.role}</p>
                <p className="mt-1 text-sm text-muted-foreground">Speaks {m.languages}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-border bg-card">
        <div className="container-page grid gap-8 py-14 md:grid-cols-3">
          <div>
            <p className="text-eyebrow text-primary">Registered business</p>
            <p className="mt-3 font-semibold">{settings.companyName}</p>
            <p className="mt-1 text-sm text-muted-foreground">NIB {settings.nib}</p>
          </div>
          <div>
            <p className="text-eyebrow text-primary">Areas we cover</p>
            <p className="mt-3 text-sm text-muted-foreground">{areas.map((a) => a.name).join(" · ")}</p>
          </div>
          <div>
            <p className="text-eyebrow text-primary">Office</p>
            <p className="mt-3 text-sm text-muted-foreground">{settings.address}</p>
            <Button asChild variant="link" className="mt-2 h-auto px-0">
              <Link href="/contact">Visit or call us →</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
