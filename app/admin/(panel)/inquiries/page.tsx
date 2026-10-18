import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminListSkeleton } from "@/components/admin/skeleton";
import { CalendarIcon, GlobeIcon, MailIcon, VideoIcon, WalletIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminPageHeader, StatusPill } from "@/components/admin/ui";
import { InquiryStatusSelect } from "@/components/admin/inquiry-status";
import { WhatsAppIcon } from "@/components/site/icons";
import { getAdminInquiries, getAdminProperties } from "@/lib/admin-data";
import { INTENT_LABEL, STATUS_LABEL, formatDate } from "@/lib/labels";
import { normalizePhone, whatsappLink } from "@/lib/whatsapp";
import type { InquiryIntent, InquiryStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Inquiries" };

const TIMELINE: Record<string, string> = { "<3m": "Within 3 months", "3-6m": "3–6 months", ">6m": "6+ months" };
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
    <div className="grid gap-8">
      <AdminPageHeader title="Inquiries" description="Most serious first: viewings, documents and price discussions." />

      <div className="grid gap-3">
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
        <p className="rounded-xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">No inquiries here.</p>
      ) : (
        <ul className="grid gap-4">
          {filtered.map((i) => {
            const property = i.propertyId ? bySlug.get(i.propertyId) : undefined;
            const phone = i.phone ? normalizePhone(i.phone) : null;
            const firstName = i.name.split(" ")[0];
            return (
              <li key={i.id} className={cn("rounded-xl border bg-card p-5", i.status === "new" ? "border-accent/60" : "border-border")}>
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusPill tone={i.intent === "general" ? "neutral" : "primary"}>{INTENT_LABEL[i.intent]}</StatusPill>
                      {i.status === "new" && <StatusPill tone="warning">New</StatusPill>}
                      <span className="text-xs text-muted-foreground">{timeFormat.format(new Date(i.createdAt))} WITA</span>
                    </div>
                    <p className="mt-2 text-lg font-semibold">{i.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {property ? (
                        <Link href={`/admin/properties/${property.id}`} className="hover:text-primary">
                          {property.title}
                        </Link>
                      ) : (
                        "General inquiry"
                      )}
                    </p>
                  </div>
                  <InquiryStatusSelect id={i.id} status={i.status} />
                </div>

                <p className="mt-4 rounded-lg bg-background p-4 text-sm whitespace-pre-wrap">{i.message}</p>

                <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
                  {i.preferredDate && (
                    <Meta icon={i.viewingMode === "video" ? VideoIcon : CalendarIcon}>
                      {formatDate(i.preferredDate)} · {i.viewingMode === "video" ? "Video call" : "On site"}
                    </Meta>
                  )}
                  {i.budgetRange && <Meta icon={WalletIcon}>{i.budgetRange}</Meta>}
                  {i.purchaseTimeline && <Meta icon={CalendarIcon}>{TIMELINE[i.purchaseTimeline] ?? i.purchaseTimeline}</Meta>}
                  {(i.country || i.visitorTimezone) && <Meta icon={GlobeIcon}>{[i.country, i.visitorTimezone].filter(Boolean).join(" · ")}</Meta>}
                </dl>

                <div className="mt-5 flex flex-wrap gap-2">
                  {phone && (
                    <Button asChild size="sm">
                      <a
                        href={whatsappLink(phone, `Hi ${firstName}, this is Villa Krisna Agung — thank you for your message${property ? ` about ${property.title}` : ""}.`)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <WhatsAppIcon className="size-4" /> Reply on WhatsApp
                      </a>
                    </Button>
                  )}
                  <Button asChild size="sm" variant="outline">
                    <a href={`mailto:${i.email}?subject=${encodeURIComponent(`Your inquiry${property ? ` — ${property.title}` : ""}`)}`}>
                      <MailIcon /> {i.email}
                    </a>
                  </Button>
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
    <div className="flex flex-wrap items-center gap-2">
      <span className="w-14 text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">{label}</span>
      {items.map(([v, l]) => (
        <Link
          key={v || "any"}
          href={href(v)}
          className={cn("rounded-full px-3 py-1 text-sm", active === v ? "bg-primary text-primary-foreground" : "bg-card hover:bg-secondary")}
        >
          {l}
        </Link>
      ))}
    </div>
  );
}

function Meta({ icon: Icon, children }: { icon: typeof CalendarIcon; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-1.5">
      <Icon className="size-4 text-accent" strokeWidth={1.75} />
      <dd>{children}</dd>
    </div>
  );
}
