import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRightIcon, CheckIcon, InfoIcon } from "lucide-react";
import type { Area, DocStatus, NearbyPlace, Property } from "@/lib/types";
import {
  DOC_STATUS_LABEL,
  formatDate,
  formatDriveTime,
  includedLabel,
  NEARBY_LABEL,
  OWNERSHIP_EXPLAINER,
  OWNERSHIP_LABEL,
} from "@/lib/labels";
import { formatPrice } from "@/lib/currency";
import { Reveal } from "@/components/motion/reveal";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { AskButton, AskUs } from "./ask";
import { cn } from "@/lib/utils";

/**
 * One answer block = one visitor question from PRD §5. Long-read layout: the heading and the
 * plain-language question sit in a narrow left column, the answer runs on the right.
 */
export function AnswerBlock({ id, title, question, children }: { id: string; title: string; question?: string; children: ReactNode }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-28 border-t border-border py-12 md:py-16 xl:grid xl:grid-cols-[13rem_minmax(0,1fr)] xl:gap-12"
    >
      <div className="mb-8 xl:mb-0">
        <h2 id={`${id}-title`} className="text-h3 text-balance">
          {title}
        </h2>
        {question && <p className="mt-2 max-w-xs text-sm text-pretty text-muted-foreground">{question}</p>}
      </div>
      <Reveal y={24} className="min-w-0">
        {children}
      </Reveal>
    </section>
  );
}

const linkClass = "link-draw inline-flex items-center gap-1.5 text-sm text-accent";

export function OwnershipBlock({ property }: { property: Property }) {
  if (property.listingType === "rent") return null;
  const { ownership } = property;
  return (
    <AnswerBlock id="ownership" title="Ownership" question="Can a foreigner own it, and for how long?">
      {ownership ? (
        <div className="grid gap-8">
          <p className="flex items-center gap-3 text-h2">
            {OWNERSHIP_LABEL[ownership]}
            <Tooltip>
              <TooltipTrigger
                aria-label={`What is ${OWNERSHIP_LABEL[ownership]}?`}
                className="grid size-11 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <InfoIcon className="size-5" strokeWidth={1.5} />
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">{OWNERSHIP_EXPLAINER[ownership]}</TooltipContent>
            </Tooltip>
          </p>
          {ownership === "leasehold" && (
            <FactList>
              <Fact label="Years remaining">{property.leaseYearsLeft ?? "Ask us"}</Fact>
              <Fact label="Extension option">
                {property.leaseExtendable === null ? "Ask us" : property.leaseExtendable ? "Yes, in the agreement" : "No"}
              </Fact>
            </FactList>
          )}
          <p className="max-w-[64ch] text-body text-pretty text-muted-foreground">{OWNERSHIP_EXPLAINER[ownership]}</p>
          {property.foreignEligibility && (
            <div className="rounded-lg bg-secondary px-6 py-5">
              <h3 className="text-sm font-medium">For foreign buyers</h3>
              <p className="mt-2 max-w-[64ch] text-sm leading-relaxed text-muted-foreground">{property.foreignEligibility}</p>
            </div>
          )}
          <Link href="/how-to-buy#ownership" className={linkClass}>
            How each ownership route works <ArrowRightIcon className="size-4" strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <AskUs
          topic="The ownership type"
          intent="legal_docs"
          message={`What is the ownership type of ${property.title}, and can a foreigner buy it?`}
        />
      )}
    </AnswerBlock>
  );
}

const DOC_DOT: Record<DocStatus, string> = {
  available: "bg-success",
  in_progress: "bg-warning",
  not_applicable: "bg-border",
  unknown: "bg-border",
};

export function LegalBlock({ property }: { property: Property }) {
  if (property.listingType === "rent") return null;
  const known = property.legalDocs.filter((d) => d.status !== "unknown");
  const unknown = property.legalDocs.filter((d) => d.status === "unknown");
  const available = known.filter((d) => d.status === "available").length;
  const relevant = property.legalDocs.filter((d) => d.status !== "not_applicable").length;
  return (
    <AnswerBlock id="legal" title="Legal checklist" question="Which certificates and permits are in place?">
      {known.length > 0 ? (
        <div className="grid gap-8">
          <p className="text-lead text-pretty">
            {available} of {relevant} documents available
            {unknown.length > 0 ? `, ${unknown.length} still to confirm with the owner.` : "."}
          </p>
          <ul className="divide-y divide-border border-y border-border">
            {known.map((d) => (
              <li key={d.doc} className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-6 gap-y-1 py-5">
                <p className="font-medium">{d.doc}</p>
                <p className={cn("inline-flex items-center gap-2 text-sm", d.status === "not_applicable" ? "text-muted-foreground" : "text-foreground")}>
                  <span aria-hidden="true" className={cn("size-2 rounded-full", DOC_DOT[d.status])} />
                  {DOC_STATUS_LABEL[d.status]}
                </p>
                {d.note && <p className="col-span-2 text-sm text-muted-foreground">{d.note}</p>}
              </li>
            ))}
            {unknown.map((d) => (
              <li key={d.doc} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 py-3">
                <p className="font-medium text-muted-foreground">{d.doc}</p>
                <AskButton intent="legal_docs" message={`Could you confirm the status of the ${d.doc} for ${property.title}?`} className="min-h-11 text-sm">
                  Ask about this
                </AskButton>
              </li>
            ))}
          </ul>
          <p className="max-w-[64ch] text-sm text-muted-foreground">
            Copies are shared after a short introductory call. Always have an independent notary verify documents before paying a deposit.{" "}
            <AskButton intent="legal_docs" message={`Could you share copies of the documents for ${property.title}?`}>
              Request copies
            </AskButton>
          </p>
        </div>
      ) : (
        <AskUs
          topic="The document status"
          intent="legal_docs"
          message={`Could you tell me which certificates and permits are in place for ${property.title}?`}
        />
      )}
    </AnswerBlock>
  );
}

export function LocationBlock({ property, area }: { property: Property; area?: Area }) {
  const hasMap = property.lat !== null && property.lng !== null;
  // Area-level by default (PRD OQ8): round to ~1 km unless the owner allows the exact spot.
  const precision = property.showExactLocation ? 5 : 2;
  const q = hasMap ? `${property.lat!.toFixed(precision)},${property.lng!.toFixed(precision)}` : "";
  return (
    <AnswerBlock id="location" title={area ? `Location in ${area.name}` : "Location"} question="What is nearby, and how far is it?">
      {property.nearby.length > 0 ? (
        <NearbyList places={property.nearby} />
      ) : (
        <AskUs topic="Drive times to the beach, airport and town" message={`How far is ${property.title} from the beach, the airport and the nearest hospital?`} />
      )}
      {hasMap && (
        <figure className="mt-10">
          <div className="overflow-hidden rounded-xl bg-secondary">
            <iframe
              title={`Map of the area around ${property.title}`}
              src={`https://www.google.com/maps?q=${q}&z=${property.showExactLocation ? 15 : 13}&output=embed`}
              className="aspect-[16/10] h-full min-h-64 w-full grayscale-[40%] sepia-[12%]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          {!property.showExactLocation && (
            <figcaption className="mt-3 text-sm text-muted-foreground">Map shows the general area. The exact location is shared before a viewing.</figcaption>
          )}
        </figure>
      )}
      <p className="mt-4 text-sm text-muted-foreground">{nearbyFootnote(property.nearby)}</p>
    </AnswerBlock>
  );
}

/** Travel-time note matching the list: brochure figures carry their own caveat. */
export function nearbyFootnote(places: NearbyPlace[]): string {
  return places.some((n) => n.travel)
    ? "Travel times are by car unless otherwise stated. All distances and times require final verification."
    : "Drive times are typical daytime times by car and can vary with traffic.";
}

/**
 * Places with what they offer, distance and travel time. Brochure lists keep their own order;
 * plain drive-time lists are sorted nearest first.
 */
export function NearbyList({ places, tone = "default" }: { places: NearbyPlace[]; tone?: "default" | "light" }) {
  const sorted = places.some((n) => n.travel) ? places : [...places].sort((a, b) => a.minutes - b.minutes);
  const muted = tone === "light" ? "text-background/60" : "text-muted-foreground";
  return (
    <ul className={cn("divide-y border-y", tone === "light" ? "divide-background/15 border-background/15" : "divide-border border-border")}>
      {sorted.map((n) => (
        <li key={n.place} className="flex items-baseline justify-between gap-6 py-4">
          <div className="min-w-0">
            <p className="font-medium">{n.place}</p>
            <p className={cn("text-sm", muted)}>{n.detail ?? NEARBY_LABEL[n.kind]}</p>
          </div>
          <div className="shrink-0 text-right">
            <p className={cn("tabular-nums", n.travel ? "text-lg font-light" : "text-h3 font-light")}>{n.travel ?? formatDriveTime(n.minutes)}</p>
            {n.distance && <p className={cn("text-sm tabular-nums", muted)}>{n.distance}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function CostsBlock({ property }: { property: Property }) {
  const isRent = property.listingType === "rent";
  return (
    <AnswerBlock
      id="costs"
      title={isRent ? "Deposit and extra costs" : "Costs on top of the price"}
      question={isRent ? "What do I pay besides the rent?" : "What will it cost in total?"}
    >
      {property.extraCosts.length > 0 ? (
        <div className="grid gap-5">
          <dl className="divide-y divide-border border-y border-border">
            {property.extraCosts.map((c) => (
              <div key={c.item} className="flex items-baseline justify-between gap-6 py-4">
                <dt className="min-w-0">
                  <span className="font-medium">{c.item}</span>
                  {c.note && <span className="mt-1 block text-sm text-muted-foreground">{c.note}</span>}
                </dt>
                <dd className="shrink-0 text-right tabular-nums">{c.estimate}</dd>
              </div>
            ))}
          </dl>
          <p className="max-w-[64ch] text-sm text-muted-foreground">
            Estimates for orientation only, not legal or tax advice. Your notary confirms the exact amounts.{" "}
            {!isRent && (
              <Link href="/how-to-buy#costs" className="text-accent underline decoration-accent/35 underline-offset-4 hover:decoration-accent">
                How these costs work
              </Link>
            )}
          </p>
        </div>
      ) : (
        <AskUs topic="A cost estimate" message={`Could you give me an estimate of the total purchase costs for ${property.title}?`} />
      )}
    </AnswerBlock>
  );
}

export function RentalPotentialBlock({ property }: { property: Property }) {
  if (property.listingType === "rent" || property.rentalNightlyIdr === null || property.rentalOccupancyPct === null) return null;
  const gross = Math.round((property.rentalNightlyIdr * 365 * property.rentalOccupancyPct) / 100);
  const figures: [string, string][] = [
    ["Typical nightly rate", formatPrice(property.rentalNightlyIdr, "IDR")],
    ["Occupancy", `${property.rentalOccupancyPct}%`],
    ["Gross per year, estimated", formatPrice(gross, "IDR")],
  ];
  return (
    <AnswerBlock id="rental-potential" title="Holiday-rental potential" question="Could it earn while I'm away?">
      <dl className="grid border-y border-border sm:grid-cols-3 sm:divide-x sm:divide-border">
        {figures.map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse gap-1.5 border-b border-border py-5 last:border-b-0 sm:border-b-0 sm:px-6 sm:first:pl-0">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="text-h3 font-light tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-5 max-w-[64ch] text-sm text-muted-foreground">
        {property.rentalSourceNote} Gross figure before management fees (typically 15 to 25%), running costs and tax. Not a forecast or guarantee.
      </p>
    </AnswerBlock>
  );
}

export function RentInfoBlock({ property }: { property: Property }) {
  if (property.listingType !== "rent") return null;
  return (
    <AnswerBlock id="rent" title="Renting this villa" question="When can I move in, and what is included?">
      <FactList>
        <Fact label="Available from">{property.availableFrom ? formatDate(property.availableFrom) : "Ask us"}</Fact>
        <Fact label="Minimum stay">{property.minimumStay ?? "Ask us"}</Fact>
      </FactList>
      {property.included.length > 0 ? (
        <div className="mt-10">
          <h3 className="text-sm font-medium">Included in the rent</h3>
          <ul className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {property.included.map((i) => (
              <li key={i} className="flex items-center gap-3 text-muted-foreground">
                <CheckIcon className="size-4 shrink-0 text-success" strokeWidth={2} aria-hidden="true" /> {includedLabel(i)}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="mt-8">
          <AskUs topic="What's included in the rent" message={`What is included in the rent for ${property.title}?`} />
        </div>
      )}
    </AnswerBlock>
  );
}

/** Clean definition list: label left, value right, thin rules between rows. */
export function FactList({ children, className }: { children: ReactNode; className?: string }) {
  return <dl className={cn("divide-y divide-border border-y border-border", className)}>{children}</dl>;
}

export function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-6 py-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  );
}
