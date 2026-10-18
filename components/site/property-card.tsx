import Image from "next/image";
import Link from "next/link";
import { BathIcon, BedDoubleIcon, LandPlotIcon, MapPinIcon } from "lucide-react";
import type { Area, Property } from "@/lib/types";
import { formatArea, LISTING_LABEL, ownershipBadge } from "@/lib/labels";
import { Price } from "./currency";
import { cn } from "@/lib/utils";

export function PropertyBadge({
  children,
  tone = "light",
  className,
}: {
  children: React.ReactNode;
  tone?: "light" | "sold" | "outline";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-[0.7rem] font-semibold tracking-[0.12em] uppercase",
        tone === "sold" && "bg-destructive text-background",
        tone === "light" && "bg-background/85 text-foreground backdrop-blur-md",
        tone === "outline" && "border border-border bg-card text-foreground",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function PropertyCard({
  property,
  areas,
  priority = false,
  className,
}: {
  property: Property;
  areas: Area[];
  priority?: boolean;
  className?: string;
}) {
  const cover = property.images[0];
  const area = areas.find((a) => a.slug === property.areaId);
  const ownership = ownershipBadge(property);
  const sold = property.status === "sold";
  const facts = [
    property.bedrooms !== null && { icon: BedDoubleIcon, label: `${property.bedrooms} bed` },
    property.bathrooms !== null && { icon: BathIcon, label: `${property.bathrooms} bath` },
    property.landSizeM2 !== null && { icon: LandPlotIcon, label: formatArea(property.landSizeM2)! },
  ].filter(Boolean) as { icon: typeof BedDoubleIcon; label: string }[];

  return (
    <article className={cn("group relative flex flex-col overflow-hidden rounded-lg bg-card", className)}>
      <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[4/3]">
        {cover && (
          <Image
            src={cover.url}
            alt={cover.alt || property.title}
            fill
            priority={priority}
            sizes="(min-width: 1280px) 400px, (min-width: 768px) 50vw, 100vw"
            className={cn(
              "object-cover transition-transform duration-700 ease-(--ease-soft) group-hover:scale-[1.03]",
              sold && "grayscale-[35%]",
            )}
          />
        )}
        <div className="absolute top-4 left-4 flex flex-wrap gap-2">
          {sold ? <PropertyBadge tone="sold">Sold</PropertyBadge> : <PropertyBadge>{LISTING_LABEL[property.listingType]}</PropertyBadge>}
          {ownership && property.listingType !== "rent" && property.listingType !== "leasehold" && <PropertyBadge>{ownership}</PropertyBadge>}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            <MapPinIcon className="size-3.5 text-accent" strokeWidth={1.75} />
            {area?.name ?? "North Bali"}
          </p>
          <h3 className="mt-2 text-h3 text-pretty">
            <Link href={`/properties/${property.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
              {property.title}
            </Link>
          </h3>
        </div>

        {facts.length > 0 && (
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
            {facts.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-1.5">
                <Icon className="size-4 text-primary" strokeWidth={1.5} />
                {label}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto border-t border-border pt-4">
          {sold ? (
            <p className="text-base font-semibold text-muted-foreground">Sold — see similar villas</p>
          ) : (
            <Price idr={property.priceIdr} period={property.pricePeriod} />
          )}
        </div>
      </div>
    </article>
  );
}
