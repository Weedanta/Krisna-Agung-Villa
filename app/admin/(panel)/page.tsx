import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon, ArrowUpRightIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { AdminPageHeader, riseClass, riseDelay, StatusPill } from "@/components/admin/ui";
import { getAdminFaqs, getAdminInquiries, getAdminProperties } from "@/lib/admin-data";
import { completeness, PUBLISH_WARNING_THRESHOLD } from "@/lib/completeness";
import { INTENT_LABEL } from "@/lib/labels";
import { cn } from "@/lib/utils";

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

  const figures = [
    { label: "Serious intent", value: inquiries.length ? `${Math.round((serious / inquiries.length) * 100)}%` : "0%", hint: "Viewing, documents or price" },
    { label: "Published listings", value: String(published.length), href: "/admin/properties" },
    { label: "Average completeness", value: `${average}%`, hint: "Target 80% or more" },
  ];

  return (
    <div className="grid gap-12 md:gap-16">
      <AdminPageHeader
        title="Dashboard"
        description="What needs your attention today."
        actions={
          <Button asChild size="lg" className="h-11 px-4">
            <Link href="/admin/properties/new">
              <PlusIcon /> New property
            </Link>
          </Button>
        }
      />

      <section aria-labelledby="new-inquiries" className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div className={riseClass} style={riseDelay(1, 60)}>
          <h2 id="new-inquiries" className="sr-only">
            New inquiries
          </h2>
          <Link href="/admin/inquiries?status=new" className="group inline-block">
            <span className="block text-[6rem] leading-[0.85] font-light tracking-[-0.06em] tabular-nums md:text-[8.5rem]">{newInquiries.length}</span>
            <span className="mt-4 flex items-center gap-2 text-lg tracking-[-0.01em]">
              {newInquiries.length === 1 ? "new inquiry" : "new inquiries"}
              <ArrowUpRightIcon className="size-4 text-accent transition-transform duration-500 ease-(--ease-expo) group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </Link>
          <p className="mt-2 text-sm text-muted-foreground">Reply within the promised 2 hours.</p>
        </div>

        <div className={riseClass} style={riseDelay(2, 60)}>
          <div className="flex items-baseline justify-between gap-4 border-b border-border pb-3">
            <h3 className="text-[1.0625rem] font-medium tracking-[-0.015em]">Newest first</h3>
            <Link href="/admin/inquiries" className="link-draw inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
              Open inbox <ArrowRightIcon className="size-3.5" />
            </Link>
          </div>
          {newInquiries.length === 0 ? (
            <p className="py-6 text-sm text-muted-foreground">All caught up.</p>
          ) : (
            <ul className="divide-y divide-border">
              {newInquiries.slice(0, 5).map((i, n) => (
                <li key={i.id} className={cn("flex items-center justify-between gap-4 py-4", riseClass)} style={riseDelay(n + 3, 60)}>
                  <div className="min-w-0">
                    <p className="truncate text-[0.9375rem] font-medium">{i.name}</p>
                    <p className="mt-0.5 truncate text-sm text-muted-foreground">{i.propertyId ? titleById.get(i.propertyId) : "General inquiry"}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <StatusPill tone={i.intent === "viewing" ? "primary" : "neutral"}>{INTENT_LABEL[i.intent]}</StatusPill>
                    <p className="text-xs text-muted-foreground tabular-nums">{timeFormat.format(new Date(i.createdAt))}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <ul className={cn("grid border-y border-border sm:grid-cols-3", riseClass)} style={riseDelay(4, 60)}>
        {figures.map((f, n) => (
          <li key={f.label} className={cn("py-6 sm:px-6", n > 0 && "border-t border-border sm:border-t-0 sm:border-l", n === 0 && "sm:pl-0")}>
            <p className="text-label">{f.label}</p>
            {f.href ? (
              <Link href={f.href} className="mt-2 inline-flex items-baseline gap-2 text-[2.25rem] leading-none font-light tracking-[-0.04em] tabular-nums hover:text-accent">
                {f.value}
                <ArrowUpRightIcon className="size-4 text-accent" />
              </Link>
            ) : (
              <p className="mt-2 text-[2.25rem] leading-none font-light tracking-[-0.04em] tabular-nums">{f.value}</p>
            )}
            {f.hint && <p className="mt-2 text-xs text-muted-foreground">{f.hint}</p>}
          </li>
        ))}
      </ul>

      <section aria-labelledby="needs-work" className={riseClass} style={riseDelay(5, 60)}>
        <div className="grid gap-2 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16">
          <div>
            <h2 id="needs-work" className="text-[1.5rem] leading-tight font-light tracking-[-0.03em]">
              Listings with unanswered questions
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">Published listings below {PUBLISH_WARNING_THRESHOLD}% completeness.</p>
          </div>
          {needsWork.length === 0 ? (
            <p className="border-t border-border pt-4 text-sm text-muted-foreground md:border-t-0 md:pt-1">Every published listing answers the key questions.</p>
          ) : (
            <ul className="divide-y divide-border border-y border-border">
              {needsWork.map(({ p, score, missing }) => (
                <li key={p.id}>
                  <Link href={`/admin/properties/${p.id}`} className="group block py-4 transition-colors hover:bg-card md:-mx-3 md:px-3">
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="truncate text-[0.9375rem] font-medium">{p.title}</span>
                      <span className="text-sm text-warning tabular-nums">{score}%</span>
                    </div>
                    <Progress value={score} className="mt-2.5 h-[3px] bg-border" />
                    <p className="mt-2 text-xs text-muted-foreground">Missing: {missing.slice(0, 3).join(", ")}</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
