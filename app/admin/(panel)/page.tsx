import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { AdminPageHeader, Panel, StatusPill } from "@/components/admin/ui";
import { getAdminFaqs, getAdminInquiries, getAdminProperties } from "@/lib/admin-data";
import { completeness, PUBLISH_WARNING_THRESHOLD } from "@/lib/completeness";
import { INTENT_LABEL } from "@/lib/labels";

export const metadata: Metadata = { title: "Dashboard" };

const timeFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Makassar" });

export default async function DashboardPage() {
  const [properties, inquiries, faqs] = await Promise.all([getAdminProperties(), getAdminInquiries(), getAdminFaqs()]);

  const published = properties.filter((p) => p.status === "published");
  const scored = published.map((p) => ({ p, ...completeness(p, faqs.filter((f) => f.propertyId === p.id).length) }));
  const average = scored.length ? Math.round(scored.reduce((s, x) => s + x.score, 0) / scored.length) : 0;
  const needsWork = scored.filter((x) => x.score < PUBLISH_WARNING_THRESHOLD).sort((a, b) => a.score - b.score);
  const newInquiries = inquiries.filter((i) => i.status === "new");
  const serious = inquiries.filter((i) => i.intent !== "general").length;
  const titleById = new Map(properties.map((p) => [p.id, p.title]));

  return (
    <div className="grid gap-8">
      <AdminPageHeader
        title="Dashboard"
        description="What needs your attention today."
        actions={
          <Button asChild size="xl" className="h-10">
            <Link href="/admin/properties/new">
              <PlusIcon /> New property
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="New inquiries" value={newInquiries.length} href="/admin/inquiries?status=new" />
        <Stat label="Serious intent" value={inquiries.length ? `${Math.round((serious / inquiries.length) * 100)}%` : "—"} hint="viewing, documents or price" />
        <Stat label="Published listings" value={published.length} href="/admin/properties" />
        <Stat label="Avg. completeness" value={`${average}%`} hint="target ≥ 80%" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Newest inquiries" description="Reply within the promised 2 hours.">
          {newInquiries.length === 0 ? (
            <p className="text-sm text-muted-foreground">All caught up.</p>
          ) : (
            <ul className="divide-y divide-border">
              {newInquiries.slice(0, 5).map((i) => (
                <li key={i.id} className="flex items-start justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{i.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{i.propertyId ? titleById.get(i.propertyId) : "General inquiry"}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <StatusPill tone={i.intent === "viewing" ? "primary" : "neutral"}>{INTENT_LABEL[i.intent]}</StatusPill>
                    <p className="mt-1 text-xs text-muted-foreground">{timeFormat.format(new Date(i.createdAt))}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <Button asChild variant="link" className="mt-3 h-auto px-0">
            <Link href="/admin/inquiries">
              Open inbox <ArrowRightIcon />
            </Link>
          </Button>
        </Panel>

        <Panel title="Listings with unanswered questions" description={`Published listings below ${PUBLISH_WARNING_THRESHOLD}% completeness.`}>
          {needsWork.length === 0 ? (
            <p className="text-sm text-muted-foreground">Every published listing answers the key questions.</p>
          ) : (
            <ul className="grid gap-4">
              {needsWork.map(({ p, score, missing }) => (
                <li key={p.id}>
                  <div className="flex items-center justify-between gap-4">
                    <Link href={`/admin/properties/${p.id}`} className="truncate text-sm font-semibold hover:text-primary">
                      {p.title}
                    </Link>
                    <span className="text-sm tabular-nums text-muted-foreground">{score}%</span>
                  </div>
                  <Progress value={score} className="mt-2 h-1.5" />
                  <p className="mt-1.5 text-xs text-muted-foreground">Missing: {missing.slice(0, 3).join(", ")}</p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}

function Stat({ label, value, hint, href }: { label: string; value: string | number; hint?: string; href?: string }) {
  const body = (
    <>
      <p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">{label}</p>
      <p className="mt-2 font-display text-[2.75rem] leading-none">{value}</p>
      {hint && <p className="mt-2 text-xs text-muted-foreground">{hint}</p>}
    </>
  );
  return href ? (
    <Link href={href} className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50">
      {body}
    </Link>
  ) : (
    <div className="rounded-xl border border-border bg-card p-5">{body}</div>
  );
}
