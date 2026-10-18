import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ExternalLinkIcon, PlusIcon, StarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { AdminPageHeader, StatusPill } from "@/components/admin/ui";
import { getAdminFaqs, getAdminProperties } from "@/lib/admin-data";
import { completeness, PUBLISH_WARNING_THRESHOLD } from "@/lib/completeness";
import { formatPrice, PRICE_PERIOD_SUFFIX } from "@/lib/currency";
import { LISTING_LABEL } from "@/lib/labels";
import type { PropertyStatus } from "@/lib/types";

export const metadata: Metadata = { title: "Properties" };

const STATUS_TONE: Record<PropertyStatus, "neutral" | "success" | "warning" | "danger"> = {
  draft: "neutral",
  published: "success",
  sold: "danger",
  archived: "warning",
};

export default async function AdminPropertiesPage() {
  const [properties, faqs] = await Promise.all([getAdminProperties(), getAdminFaqs()]);

  return (
    <div className="grid gap-8">
      <AdminPageHeader
        title="Properties"
        description={`${properties.length} listings. The completeness score shows how many buyer questions each page answers.`}
        actions={
          <Button asChild size="xl" className="h-10">
            <Link href="/admin/properties/new">
              <PlusIcon /> New property
            </Link>
          </Button>
        }
      />

      <ul className="grid gap-3">
        {properties.map((p) => {
          const { score } = completeness(p, faqs.filter((f) => f.propertyId === p.id).length);
          return (
            <li key={p.id} className="grid grid-cols-[72px_1fr] items-center gap-4 rounded-xl border border-border bg-card p-3 md:grid-cols-[96px_1fr_160px_180px_auto]">
              <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-secondary">
                {p.images[0] && <Image src={p.images[0].url} alt="" fill sizes="96px" className="object-cover" />}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusPill tone={STATUS_TONE[p.status]}>{p.status}</StatusPill>
                  <span className="text-xs text-muted-foreground">{LISTING_LABEL[p.listingType]}</span>
                  {p.isFeatured && <StarIcon className="size-3.5 fill-brass text-brass" aria-label="Featured" />}
                </div>
                <Link href={`/admin/properties/${p.id}`} className="mt-1 block truncate font-semibold hover:text-primary">
                  {p.title}
                </Link>
                <p className="truncate text-xs text-muted-foreground">/properties/{p.slug}</p>
              </div>
              <p className="col-span-2 text-sm tabular-nums md:col-span-1">
                {p.priceIdr ? `${formatPrice(p.priceIdr, "IDR")}${PRICE_PERIOD_SUFFIX[p.pricePeriod]}` : "Price on request"}
              </p>
              <div className="col-span-2 md:col-span-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Completeness</span>
                  <span className={score < PUBLISH_WARNING_THRESHOLD ? "font-semibold text-warning" : "font-semibold"}>{score}%</span>
                </div>
                <Progress value={score} className="mt-1.5 h-1.5" />
              </div>
              <div className="col-span-2 flex gap-2 md:col-span-1">
                <Button asChild variant="outline" size="sm">
                  <Link href={`/admin/properties/${p.id}`}>Edit</Link>
                </Button>
                {(p.status === "published" || p.status === "sold") && (
                  <Button asChild variant="ghost" size="icon-sm" aria-label="View on site">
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
