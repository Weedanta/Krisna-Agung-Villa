import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ExternalLinkIcon, PlusIcon, StarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { AdminPageHeader, riseClass, riseDelay, StatusPill } from "@/components/admin/ui";
import { getAdminFaqs, getAdminProperties } from "@/lib/admin-data";
import { completeness, PUBLISH_WARNING_THRESHOLD } from "@/lib/completeness";
import { formatPrice, PRICE_PERIOD_SUFFIX } from "@/lib/currency";
import { LISTING_LABEL } from "@/lib/labels";
import type { PropertyStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Properties" };

const STATUS_TONE: Record<PropertyStatus, "neutral" | "success" | "warning" | "danger"> = {
  draft: "neutral",
  published: "success",
  sold: "danger",
  archived: "warning",
};

const STATUS_TEXT: Record<PropertyStatus, string> = {
  draft: "Draft",
  published: "Published",
  sold: "Sold",
  archived: "Archived",
};

export default async function AdminPropertiesPage() {
  const [properties, faqs] = await Promise.all([getAdminProperties(), getAdminFaqs()]);

  return (
    <div className="grid gap-10">
      <AdminPageHeader
        title="Properties"
        description={`${properties.length} listings. The completeness score shows how many buyer questions each page answers.`}
        actions={
          <Button asChild size="lg" className="h-11 px-4">
            <Link href="/admin/properties/new">
              <PlusIcon /> New property
            </Link>
          </Button>
        }
      />

      <ul className="divide-y divide-border border-y border-border">
        {properties.map((p, n) => {
          const { score } = completeness(p, faqs.filter((f) => f.propertyId === p.id).length);
          const low = score < PUBLISH_WARNING_THRESHOLD;
          return (
            <li
              key={p.id}
              className={cn(
                "group grid grid-cols-[88px_minmax(0,1fr)] items-center gap-x-4 gap-y-4 py-5 md:grid-cols-[112px_minmax(0,1fr)_170px_170px_auto] md:gap-x-6",
                riseClass,
              )}
              style={riseDelay(n)}
            >
              <Link href={`/admin/properties/${p.id}`} tabIndex={-1} aria-hidden="true" className="relative block aspect-[4/3] overflow-hidden rounded-md bg-secondary">
                {p.images[0] && (
                  <Image
                    src={p.images[0].url}
                    alt=""
                    fill
                    sizes="112px"
                    className="object-cover transition-transform duration-700 ease-(--ease-expo) group-hover:scale-[1.04]"
                  />
                )}
              </Link>
              <div className="min-w-0">
                <Link href={`/admin/properties/${p.id}`} className="block truncate text-[1.0625rem] font-medium tracking-[-0.015em] hover:text-accent">
                  {p.title}
                </Link>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <StatusPill tone={STATUS_TONE[p.status]}>{STATUS_TEXT[p.status]}</StatusPill>
                  <span className="text-xs text-muted-foreground">{LISTING_LABEL[p.listingType]}</span>
                  {p.isFeatured && (
                    <span className="inline-flex items-center gap-1 text-xs text-accent">
                      <StarIcon className="size-3 fill-current" aria-hidden="true" /> Featured
                    </span>
                  )}
                </div>
                <p className="mt-1 truncate text-xs text-muted-foreground/80">/properties/{p.slug}</p>
              </div>
              <div className="col-span-2 md:col-span-1">
                <p className="text-label md:hidden">Price</p>
                <p className="text-[0.9375rem] tabular-nums">
                  {p.priceIdr ? `${formatPrice(p.priceIdr, "IDR")}${PRICE_PERIOD_SUFFIX[p.pricePeriod]}` : "Price on request"}
                </p>
              </div>
              <div className="col-span-2 md:col-span-1">
                <div className="flex items-baseline justify-between text-xs">
                  <span className="text-label">Completeness</span>
                  <span className={cn("text-sm tabular-nums", low ? "text-warning" : "text-foreground")}>{score}%</span>
                </div>
                <Progress value={score} className="mt-2 h-[3px] bg-border" />
              </div>
              <div className="col-span-2 flex gap-2 md:col-span-1 md:justify-end">
                <Button asChild variant="outline" className="h-11 flex-1 px-4 md:h-9 md:flex-none">
                  <Link href={`/admin/properties/${p.id}`}>Edit</Link>
                </Button>
                {(p.status === "published" || p.status === "sold") && (
                  <Button asChild variant="ghost" className="size-11 md:size-9" aria-label="View on site">
                    <Link href={`/properties/${p.slug}`} target="_blank">
                      <ExternalLinkIcon />
                    </Link>
                  </Button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
