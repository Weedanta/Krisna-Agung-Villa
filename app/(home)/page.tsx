import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, CalendarCheckIcon, FileCheck2Icon, MessageCircleIcon, ShieldCheckIcon, VideoIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PropertyCard } from "@/components/site/property-card";
import { QuickSearch } from "@/components/site/quick-search";
import { Eyebrow, SectionHeading } from "@/components/site/section-heading";
import { FaqAccordion } from "@/components/site/faq-accordion";
import { getAreas, getFeaturedProperties, getGlobalFaqs, getPublicProperties, getSettings } from "@/lib/data";
import { formatDriveTime } from "@/lib/labels";
import { photo, PHOTOS } from "@/lib/seed";
import { whatsappLink } from "@/lib/whatsapp";

const BUYING_STEPS = [
  { title: "Talk it through", text: "A 20-minute call about budget, how you'll use the villa and which ownership route fits." },
  { title: "View in person or by video", text: "Live video viewings in your time zone, or we walk the property with you on site." },
  { title: "Independent checks", text: "A notary verifies the certificate, zoning and permits before any deposit is paid." },
  { title: "Sign and settle", text: "Deeds are signed before a notary; we stay with you through the handover." },
];

export default async function HomePage() {
  const [settings, featured, areas, faqs, all] = await Promise.all([
    getSettings(),
    getFeaturedProperties(6),
    getAreas(),
    getGlobalFaqs(),
    getPublicProperties(),
  ]);
  const homeFaqs = faqs.filter((f) => f.showOnHome).slice(0, 5);
  const countByArea = (slug: string) => all.filter((p) => p.areaId === slug && p.status === "published").length;
  const viewingWa = whatsappLink(settings.whatsapp, "Hi, I'd like to schedule a viewing (on site or by video call).");

  return (
    <>
      {/* 1 · Hero — Q1 */}
      <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-surface-dark text-background">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <Image
            src={settings.hero.imageUrl}
            alt="Private pool and garden bale at golden hour"
            fill
            priority
            sizes="100vw"
            className="animate-kenburns object-cover"
          />
        </div>
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-surface-dark/85 via-surface-dark/35 to-surface-dark/25" />
        <div className="container-page pt-36 pb-12 md:pb-16">
          <div className="max-w-3xl">
            <Eyebrow tone="light" className="animate-rise">Villas & land · Lovina · Seririt · Munduk</Eyebrow>
            <h1 className="mt-6 animate-rise text-display text-balance [animation-delay:80ms]">
              {settings.hero.headline} <em className="font-normal italic">{settings.hero.emphasis}</em>
            </h1>
            <p className="mt-6 max-w-xl animate-rise text-body text-background/85 [animation-delay:160ms]">{settings.hero.subheadline}</p>
          </div>
          <div className="mt-10 max-w-4xl animate-rise [animation-delay:240ms]">
            <QuickSearch areas={areas} />
          </div>
        </div>
      </section>

      {/* 2 · Trust strip — Q4, Q12, Q13 */}
      <section aria-label="Our promise" className="border-b border-border bg-card">
        <ul className="container-page grid gap-6 py-8 sm:grid-cols-3 sm:gap-8">
          {[
            { icon: ShieldCheckIcon, title: "Ownership stated up front", text: "Freehold, leasehold or HGB — and who can hold it." },
            { icon: FileCheck2Icon, title: "Legal checklist on every listing", text: "Certificate, permits and zoning, with their status." },
            { icon: MessageCircleIcon, title: settings.responsePromise, text: settings.serviceHours },
          ].map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-start gap-4">
              <Icon className="mt-0.5 size-6 shrink-0 text-accent" strokeWidth={1.4} />
              <div>
                <p className="text-sm font-semibold">{title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* 3 · Featured — Q1, Q2 */}
      <section className="section-y">
        <div className="container-page">
          <SectionHeading
            eyebrow="Featured"
            title={
              <>
                Villas we&apos;d <em className="italic">happily</em> show you this week
              </>
            }
            intro="Each one comes with its documents, drive times and a cost estimate on the page."
            action={
              <Button asChild variant="link" className="h-auto px-0 text-sm font-semibold tracking-wide">
                <Link href="/properties">
                  View all properties <ArrowRightIcon />
                </Link>
              </Button>
            }
          />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p, i) => (
              <PropertyCard key={p.id} property={p} areas={areas} priority={i < 3} />
            ))}
          </div>
        </div>
      </section>

      {/* 4 · Explore by area — Q5 */}
      <section className="grain section-y bg-secondary">
        <div className="container-page">
          <SectionHeading
            eyebrow="Explore by area"
            title="Four corners of North Bali"
            intro="How far is the beach? The airport? Every area shows typical drive times, so you can judge the location before you fall for a villa."
          />
          <ul className="mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {areas.map((a) => (
              <li key={a.slug}>
                <Link href={`/properties?area=${a.slug}`} className="group block">
                  <div className="arch relative aspect-[3/4] overflow-hidden">
                    <Image
                      src={a.coverUrl}
                      alt={`${a.name}, North Bali`}
                      fill
                      sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition-transform duration-700 ease-(--ease-soft) group-hover:scale-[1.04]"
                    />
                  </div>
                  <h3 className="mt-5 font-display text-[1.9rem] leading-none">{a.name}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{a.description}</p>
                  <p className="mt-3 text-xs font-semibold tracking-[0.12em] text-primary uppercase">
                    {a.toBeachMinutes !== null && <>Beach {formatDriveTime(a.toBeachMinutes)}</>}
                    {a.toAirportMinutes !== null && <> · Airport {formatDriveTime(a.toAirportMinutes)}</>}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {countByArea(a.slug)} {countByArea(a.slug) === 1 ? "listing" : "listings"}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 5 · Buying in Bali, made clear — Q3, Q10 */}
      <section className="section-y">
        <div className="container-page grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow="Buying in Bali, made clear"
              title="Four steps, no surprises"
              intro="Foreigners can't hold freehold title — but there are clear, legal ways to own a villa here. We explain which one fits before you choose a property."
            />
            <Button asChild size="xl" className="mt-8">
              <Link href="/how-to-buy">
                Read the full guide <ArrowRightIcon />
              </Link>
            </Button>
          </div>
          <ol className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:col-span-7">
            {BUYING_STEPS.map((s, i) => (
              <li key={s.title} className="bg-card p-7">
                <span className="font-display text-[2.5rem] leading-none text-brass">0{i + 1}</span>
                <h3 className="mt-4 text-h3">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 6 · About snippet — Q12 */}
      <section className="section-y bg-card">
        <div className="container-page grid items-center gap-12 md:grid-cols-2 lg:gap-20">
          <div className="arch relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden">
            <Image
              src={photo(PHOTOS.jungleBalcony, 1200)}
              alt="Veranda overlooking the hills of North Bali"
              fill
              sizes="(min-width: 768px) 40vw, 100vw"
              className="object-cover"
            />
          </div>
          <div>
            <Eyebrow>About us</Eyebrow>
            <h2 className="mt-5 text-h2 text-balance">
              A small, local team that answers the <em className="italic">hard questions</em> first
            </h2>
            <p className="mt-5 text-body text-muted-foreground">
              Since {settings.foundedYear} we&apos;ve helped families and investors from Europe, Australia and across Indonesia find homes in
              North Bali. We live here, we know the notaries, and we&apos;d rather lose a sale than see you buy the wrong property.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="xl" variant="outline">
                <Link href="/about">Meet the team</Link>
              </Button>
              <Button asChild size="xl" variant="ghost">
                <Link href="/contact">Talk to us</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 8 · Top FAQs — Q14 */}
      <section className="section-y">
        <div className="container-page grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading eyebrow="Questions" title="What buyers ask us most" />
            <Button asChild variant="link" className="mt-6 h-auto px-0 text-sm font-semibold">
              <Link href="/faq">
                All questions & answers <ArrowRightIcon />
              </Link>
            </Button>
          </div>
          <div className="lg:col-span-8">
            <FaqAccordion faqs={homeFaqs} defaultOpen={homeFaqs[0]?.id} />
          </div>
        </div>
      </section>

      {/* 9 · Closing CTA — Q11 */}
      <section className="relative isolate overflow-hidden bg-surface-dark text-background">
        <Image src={photo(PHOTOS.oceanDeck, 2000)} alt="" fill sizes="100vw" className="-z-10 object-cover opacity-40" />
        <div className="container-page section-y text-center">
          <Eyebrow tone="light" className="[&>span]:mx-auto">Viewings</Eyebrow>
          <h2 className="mx-auto mt-5 max-w-3xl text-h1 text-balance">
            See it for yourself — <em className="italic">on site or by video call</em>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-body text-background/80">
            Tell us a date that works in your time zone. We&apos;ll confirm within {settings.responsePromise.replace(/^Usually replies within /i, "")}.
          </p>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild size="xl" variant="light">
              <Link href="/contact?intent=viewing">
                <CalendarCheckIcon /> Schedule a viewing
              </Link>
            </Button>
            <Button asChild size="xl" variant="outline-light">
              <a href={viewingWa} target="_blank" rel="noopener noreferrer">
                <VideoIcon /> Ask for a video call
              </a>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
