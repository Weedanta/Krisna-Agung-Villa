import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminListSkeleton } from "@/components/admin/skeleton";
import { CalendarIcon, GlobeIcon, MailIcon, VideoIcon, WalletIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminPageHeader, riseClass, riseDelay, StatusPill } from "@/components/admin/ui";
import { InquiryStatusSelect } from "@/components/admin/inquiry-status";
import { WhatsAppIcon } from "@/components/site/icons";
import { getAdminInquiries, getAdminProperties } from "@/lib/admin-data";
import { INTENT_LABEL, STATUS_LABEL, formatDate } from "@/lib/labels";
import { normalizePhone, whatsappLink } from "@/lib/whatsapp";
import type { InquiryIntent, InquiryStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Inquiries" };

const TIMELINE: Record<string, string> = { "<3m": "Within 3 months", "3-6m": "3 to 6 months", ">6m": "6+ months" };
const timeFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Makassar" });
const OPEN: InquiryStatus[] = ["new", "contacted", "viewing_scheduled", "negotiating"];

export default function InquiriesPage({ searchParams }: PageProps<"/admin/inquiries">) {
  return (
    <Suspense fallback={<AdminListSkeleton />}>
      <Inbox searchParams={searchParams} />
    </Suspense>
  );
}

async function Inbox({ searchParams }: Pick<PageProps<"/admin/inquiries">, "searchParams">) {
  const params = await searchParams;
  const intent = typeof params.intent === "string" && params.intent in INTENT_LABEL ? (params.intent as InquiryIntent) : undefined;
  const status = typeof params.status === "string" && (params.status in STATUS_LABEL || params.status === "open") ? params.status : "open";

  const [inquiries, properties] = await Promise.all([getAdminInquiries(), getAdminProperties()]);
  const bySlug = new Map(properties.map((p) => [p.id, p]));
  const filtered = inquiries.filter(
    (i) => (!intent || i.intent === intent) && (status === "all" || (status === "open" ? OPEN.includes(i.status) : i.status === status)),
  );
  // Serious intents first within the same day, newest first overall (PRD user story 16).
  const rank = (i: (typeof filtered)[number]) => (i.intent === "general" ? 1 : 0);
  filtered.sort((a, b) => b.createdAt.slice(0, 10).localeCompare(a.createdAt.slice(0, 10)) || rank(a) - rank(b) || b.createdAt.localeCompare(a.createdAt));

  const href = (patch: Record<string, string | undefined>) => {
    const qs = new URLSearchParams();
    const next = { intent, status, ...patch };
    if (next.intent) qs.set("intent", next.intent);
    if (next.status && next.status !== "open") qs.set("status", next.status);
    const str = qs.toString();
    return str ? `/admin/inquiries?${str}` : "/admin/inquiries";
  };

  return (
    <div className="grid gap-10">
      <AdminPageHeader title="Inquiries" description="Most serious first: viewings, documents and price discussions." />

      <div className={cn("grid gap-4 border-b border-border pb-6", riseClass)} style={riseDelay(1)}>
        <FilterRow
          label="Status"
          items={[
            ["open", "Open"],
            ["new", "New"],
            ["contacted", "Contacted"],
            ["viewing_scheduled", "Viewing scheduled"],
            ["negotiating", "Negotiating"],
            ["closed", "Closed"],
            ["lost", "Lost"],
            ["all", "All"],
          ]}
          active={status}
          href={(v) => href({ status: v })}
        />
        <FilterRow
          label="Intent"
          items={[["", "Any"], ...(Object.entries(INTENT_LABEL) as [string, string][])]}
          active={intent ?? ""}
          href={(v) => href({ intent: v || undefined })}
        />
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-6 py-14 text-center text-sm text-muted-foreground">No inquiries here.</p>
      ) : (
        <ul className="grid gap-4">
          {filtered.map((i, n) => {
            const property = i.propertyId ? bySlug.get(i.propertyId) : undefined;
            const phone = i.phone ? normalizePhone(i.phone) : null;
            const firstName = i.name.split(" ")[0];
            const isNew = i.status === "new";
            return (
              <li key={i.id} className={cn("rounded-xl border border-border bg-card p-5 md:p-7", riseClass)} style={riseDelay(n + 2)}>
                <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_13rem] md:gap-10">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusPill tone={i.intent === "general" ? "neutral" : "primary"}>{INTENT_LABEL[i.intent]}</StatusPill>
                      {isNew && <StatusPill tone="warning">New</StatusPill>}
                    </div>
                    <p className="mt-3 text-[1.375rem] leading-tight font-light tracking-[-0.025em]">{i.name}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {property ? (
                        <Link href={`/admin/properties/${property.id}`} className="link-draw hover:text-foreground">
                          {property.title}
                        </Link>
                      ) : (
                        "General inquiry"
                      )}
                    </p>

                    <p className="mt-5 border-t border-border pt-5 text-[0.9375rem] leading-relaxed whitespace-pre-wrap">{i.message}</p>

                    {(i.preferredDate || i.budgetRange || i.purchaseTimeline || i.country || i.visitorTimezone) && (
                      <dl className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
                        {i.preferredDate && (
                          <Meta icon={i.viewingMode === "video" ? VideoIcon : CalendarIcon} label="Preferred viewing">
                            {formatDate(i.preferredDate)} · {i.viewingMode === "video" ? "Video call" : "On site"}
                          </Meta>
                        )}
                        {i.budgetRange && (
                          <Meta icon={WalletIcon} label="Budget">
                            {i.budgetRange}
                          </Meta>
                        )}
                        {i.purchaseTimeline && (
                          <Meta icon={CalendarIcon} label="Timeline">
                            {TIMELINE[i.purchaseTimeline] ?? i.purchaseTimeline}
                          </Meta>
                        )}
                        {(i.country || i.visitorTimezone) && (
                          <Meta icon={GlobeIcon} label="Location">
                            {[i.country, i.visitorTimezone].filter(Boolean).join(" · ")}
                          </Meta>
                        )}
                      </dl>
                    )}
                  </div>

                  <div className="grid content-start gap-3 border-t border-border pt-5 md:border-t-0 md:border-l md:pt-0 md:pl-8">
                    <p className="text-label tabular-nums">{timeFormat.format(new Date(i.createdAt))} WITA</p>
                    <InquiryStatusSelect id={i.id} status={i.status} />
                    <div className="mt-1 grid gap-2">
                      {phone && (
                        <Button asChild className="h-11 justify-start px-4 md:h-10">
                          <a
                            href={whatsappLink(phone, `Hi ${firstName}, this is Villa Krisna Agung. Thank you for your message${property ? ` about ${property.title}` : ""}.`)}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <WhatsAppIcon className="size-4" /> Reply on WhatsApp
                          </a>
                        </Button>
                      )}
                      <Button asChild variant="outline" className="h-11 min-w-0 justify-start bg-card px-4 md:h-10">
                        <a href={`mailto:${i.email}?subject=${encodeURIComponent(`Your inquiry${property ? `: ${property.title}` : ""}`)}`}>
                          <MailIcon /> <span className="truncate">{i.email}</span>
                        </a>
                      </Button>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function FilterRow({ label, items, active, href }: { label: string; items: [string, string][]; active: string; href: (v: string) => string }) {
  return (
    <div className="grid gap-2 md:grid-cols-[4.5rem_minmax(0,1fr)] md:items-center">
      <span className="text-label">{label}</span>
      <div className="-mx-5 flex gap-1.5 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden">
        {items.map(([v, l]) => (
          <Link
            key={v || "any"}
            href={href(v)}
            aria-current={active === v ? "true" : undefined}
            className={cn(
              "inline-flex h-11 shrink-0 items-center rounded-full border px-4 text-sm whitespace-nowrap transition-colors duration-300 md:h-9 md:px-3.5",
              active === v ? "border-foreground bg-foreground text-background" : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground",
            )}
          >
            {l}
          </Link>
        ))}
      </div>
    </div>
  );
}

function Meta({ icon: Icon, label, children }: { icon: typeof CalendarIcon; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-1.5">
      <dt className="sr-only">{label}</dt>
      <Icon className="size-4 text-accent" strokeWidth={1.5} aria-hidden="true" />
      <dd>{children}</dd>
    </div>
  );
}
