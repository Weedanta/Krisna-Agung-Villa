import Link from "next/link";
import type { ReactNode } from "react";
import {
  CalendarIcon,
  CheckCircle2Icon,
  CircleDashedIcon,
  CircleHelpIcon,
  ClockIcon,
  HourglassIcon,
  InfoIcon,
  MinusCircleIcon,
} from "lucide-react";
import type { Area, DocStatus, Property } from "@/lib/types";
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
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { AskButton, AskUs } from "./ask";

/** One answer block = one visitor question from PRD §5. */
export function AnswerBlock({ id, eyebrow, title, children }: { id: string; eyebrow: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28 border-t border-border py-10">
      <p className="text-eyebrow text-primary">{eyebrow}</p>
      <h2 id={`${id}-title`} className="mt-3 font-display text-[2rem] leading-tight">
        {title}
      </h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

export function OwnershipBlock({ property }: { property: Property }) {
  if (property.listingType === "rent") return null;
  const { ownership } = property;
  return (
    <AnswerBlock id="ownership" eyebrow="Q · Can I own this?" title="Ownership">
      {ownership ? (
        <div className="grid gap-6">
          <dl className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-3">
            <Fact label="Title">
              <span className="inline-flex items-center gap-1.5">
                {OWNERSHIP_LABEL[ownership]}
                <Tooltip>
                  <TooltipTrigger aria-label={`What is ${OWNERSHIP_LABEL[ownership]}?`} className="text-muted-foreground hover:text-primary">
                    <InfoIcon className="size-4" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">{OWNERSHIP_EXPLAINER[ownership]}</TooltipContent>
                </Tooltip>
              </span>
            </Fact>
            {ownership === "leasehold" && (
              <>
                <Fact label="Years remaining">{property.leaseYearsLeft ?? "Ask us"}</Fact>
                <Fact label="Extension option">
                  {property.leaseExtendable === null ? "Ask us" : property.leaseExtendable ? "Yes, in the agreement" : "No"}
                </Fact>
              </>
            )}
          </dl>
          <p className="max-w-[68ch] text-body text-muted-foreground">{OWNERSHIP_EXPLAINER[ownership]}</p>
          {property.foreignEligibility && (
            <div className="rounded-lg bg-secondary p-5">
              <p className="text-sm font-semibold">For foreign buyers</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{property.foreignEligibility}</p>
            </div>
          )}
          <Link href="/how-to-buy#ownership" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
            How each ownership route works →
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

const DOC_ICON: Record<DocStatus, { icon: typeof CheckCircle2Icon; className: string }> = {
  available: { icon: CheckCircle2Icon, className: "text-success" },
  in_progress: { icon: HourglassIcon, className: "text-warning" },
  not_applicable: { icon: MinusCircleIcon, className: "text-muted-foreground" },
  unknown: { icon: CircleHelpIcon, className: "text-muted-foreground" },
};

export function LegalBlock({ property }: { property: Property }) {
  if (property.listingType === "rent") return null;
  const known = property.legalDocs.filter((d) => d.status !== "unknown");
  const unknown = property.legalDocs.filter((d) => d.status === "unknown");
  return (
    <AnswerBlock id="legal" eyebrow="Q · Is it legally sound?" title="Legal checklist">
      {known.length > 0 ? (
        <div className="grid gap-5">
          <ul className="divide-y divide-border rounded-lg border border-border bg-card">
            {known.map((d) => {
              const { icon: Icon, className } = DOC_ICON[d.status];
              return (
                <li key={d.doc} className="flex items-start gap-4 px-5 py-4">
                  <Icon className={`mt-0.5 size-5 shrink-0 ${className}`} strokeWidth={1.6} aria-hidden="true" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold">{d.doc}</p>
                    {d.note && <p className="mt-1 text-sm text-muted-foreground">{d.note}</p>}
                  </div>
                  <span className="shrink-0 text-xs font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                    {DOC_STATUS_LABEL[d.status]}
                  </span>
                </li>
              );
            })}
            {unknown.map((d) => (
              <li key={d.doc} className="flex items-center gap-4 px-5 py-4">
                <CircleDashedIcon className="size-5 shrink-0 text-muted-foreground" strokeWidth={1.6} aria-hidden="true" />
                <p className="flex-1 text-sm">{d.doc}</p>
                <AskButton intent="legal_docs" message={`Could you confirm the status of the ${d.doc} for ${property.title}?`}>
                  Ask about this
                </AskButton>
              </li>
            ))}
          </ul>
          <p className="text-sm text-muted-foreground">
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
    <AnswerBlock id="location" eyebrow="Q · How far is everything?" title={`Location${area ? ` · ${area.name}` : ""}`}>
      {property.nearby.length > 0 ? (
        <div className="grid gap-6 lg:grid-cols-5">
          <ul className="divide-y divide-border lg:col-span-2">
            {[...property.nearby]
              .sort((a, b) => a.minutes - b.minutes)
              .map((n) => (
                <li key={n.place} className="flex items-baseline justify-between gap-4 py-3">
                  <div>
                    <p className="text-sm font-medium">{n.place}</p>
                    <p className="text-xs text-muted-foreground">{NEARBY_LABEL[n.kind]}</p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold tabular-nums">
                    <ClockIcon className="mr-1 inline size-3.5 text-accent" strokeWidth={1.75} aria-hidden="true" />
                    {formatDriveTime(n.minutes)}
                  </p>
                </li>
              ))}
          </ul>
          {hasMap && (
            <div className="overflow-hidden rounded-lg border border-border lg:col-span-3">
              <iframe
                title={`Map of the area around ${property.title}`}
                src={`https://www.google.com/maps?q=${q}&z=${property.showExactLocation ? 15 : 13}&output=embed`}
                className="aspect-[4/3] h-full min-h-64 w-full grayscale-[30%] sepia-[15%]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              {!property.showExactLocation && (
                <p className="bg-card px-4 py-2 text-xs text-muted-foreground">Map shows the general area. The exact location is shared before a viewing.</p>
              )}
            </div>
          )}
        </div>
      ) : (
        <AskUs topic="Drive times to the beach, airport and town" message={`How far is ${property.title} from the beach, the airport and the nearest hospital?`} />
      )}
      <p className="mt-4 text-xs text-muted-foreground">Drive times are typical daytime times by car and can vary with traffic.</p>
    </AnswerBlock>
  );
}

export function CostsBlock({ property }: { property: Property }) {
  const isRent = property.listingType === "rent";
  return (
    <AnswerBlock
      id="costs"
      eyebrow="Q · What will it cost in total?"
      title={isRent ? "Deposit & extra costs" : "Costs on top of the price"}
    >
      {property.extraCosts.length > 0 ? (
        <div className="grid gap-4">
          <table className="w-full overflow-hidden rounded-lg border border-border bg-card text-sm">
            <tbody className="divide-y divide-border">
              {property.extraCosts.map((c) => (
                <tr key={c.item}>
                  <th scope="row" className="px-5 py-4 text-left font-medium">
                    {c.item}
                  </th>
                  <td className="px-5 py-4 text-right text-muted-foreground tabular-nums">{c.estimate}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-xs text-muted-foreground">
            Estimates for orientation only, not legal or tax advice. Your notary confirms the exact amounts.{" "}
            {!isRent && (
              <Link href="/how-to-buy#costs" className="text-primary underline underline-offset-4">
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
  return (
    <AnswerBlock id="rental-potential" eyebrow="Q · Could it earn while I'm away?" title="Holiday-rental potential">
      <dl className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-3">
        <Fact label="Typical nightly rate">{formatPrice(property.rentalNightlyIdr, "IDR")}</Fact>
        <Fact label="Occupancy">{property.rentalOccupancyPct}%</Fact>
        <Fact label="Gross per year (est.)">{formatPrice(gross, "IDR")}</Fact>
      </dl>
      <p className="mt-4 text-xs text-muted-foreground">
        {property.rentalSourceNote} Gross figure before management fees (typically 15–25%), running costs and tax. Not a forecast or guarantee.
      </p>
    </AnswerBlock>
  );
}

export function RentInfoBlock({ property }: { property: Property }) {
  if (property.listingType !== "rent") return null;
  return (
    <AnswerBlock id="rent" eyebrow="Q · When can I move in?" title="Renting this villa">
      <dl className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2">
        <Fact label="Available from">
          {property.availableFrom ? (
            <span className="inline-flex items-center gap-2">
              <CalendarIcon className="size-4 text-accent" strokeWidth={1.75} />
              {formatDate(property.availableFrom)}
            </span>
          ) : (
            "Ask us"
          )}
        </Fact>
        <Fact label="Minimum stay">{property.minimumStay ?? "Ask us"}</Fact>
      </dl>
      {property.included.length > 0 ? (
        <div className="mt-6">
          <p className="text-sm font-semibold">Included in the rent</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {property.included.map((i) => (
              <li key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle2Icon className="size-4 text-success" strokeWidth={1.75} /> {includedLabel(i)}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="mt-6">
          <AskUs topic="What's included in the rent" message={`What is included in the rent for ${property.title}?`} />
        </div>
      )}
    </AnswerBlock>
  );
}

export function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="bg-card px-5 py-4">
      <dt className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">{label}</dt>
      <dd className="mt-1.5 text-base font-semibold">{children}</dd>
    </div>
  );
}
