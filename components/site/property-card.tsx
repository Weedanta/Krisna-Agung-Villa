import Image from "next/image";
import Link from "next/link";
import { ArrowUpRightIcon } from "lucide-react";
import type { Area, Property } from "@/lib/types";
import { formatBuilding, formatLand, LISTING_LABEL, ownershipBadge, TYPE_LABEL } from "@/lib/labels";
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
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium",
        tone === "sold" && "bg-foreground text-card",
        tone === "light" && "bg-card/90 text-foreground backdrop-blur-sm",
        tone === "outline" && "border border-border text-foreground",
        className,
      )}
    >
      {children}
    </span>
  );
}

function factLine(property: Property, areaName: string) {
  return [
    areaName,
    property.bedrooms !== null && `${property.bedrooms} bed`,
    property.bathrooms !== null && `${property.bathrooms} bath`,
    property.landSizeM2 !== null && `${formatLand(property)} land`,
  ].filter(Boolean) as string[];
}

/**
 * Listing card. `default` stacks photo over text (catalog grid, home); `wide` sets a large
 * photo beside the text for lead positions. Optional props keep the original API intact.
 */
export function PropertyCard({
  property,
  areas,
  priority = false,
  className,
  variant = "default",
  flip = false,
  imageClassName,
  sizes,
}: {
  property: Property;
  areas: Area[];
  priority?: boolean;
  className?: string;
  variant?: "default" | "wide";
  /** Wide variant only: photo on the right. */
  flip?: boolean;
  /** Overrides the photo frame's aspect ratio, e.g. "aspect-[4/5]". */
  imageClassName?: string;
  sizes?: string;
}) {
  const cover = property.images[0];
  const area = areas.find((a) => a.slug === property.areaId);
  const ownership = ownershipBadge(property);
  const sold = property.status === "sold";
  const href = `/properties/${property.slug}`;
  const facts = factLine(property, area?.name ?? "North Bali");

  const badges = (
    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
      {sold ? <PropertyBadge tone="sold">Sold</PropertyBadge> : <PropertyBadge>{LISTING_LABEL[property.listingType]}</PropertyBadge>}
      {ownership && property.listingType !== "rent" && property.listingType !== "leasehold" && <PropertyBadge>{ownership}</PropertyBadge>}
    </div>
  );

  const photo = (frame: string, defaultSizes: string) => (
    <div className={cn("relative overflow-hidden rounded-lg bg-secondary", frame)}>
      {cover && (
        <Image
          src={cover.url}
          alt={cover.alt || property.title}
          fill
          priority={priority}
          sizes={sizes ?? defaultSizes}
          className={cn(
            "object-cover transition-transform duration-700 ease-(--ease-expo) group-hover:scale-[1.04]",
            sold && "grayscale-[45%]",
          )}
        />
      )}
      {badges}
    </div>
  );

  const price = sold ? (
    <p className="text-base text-muted-foreground">Sold. Similar villas are linked on the page.</p>
  ) : (
    <Price idr={property.priceIdr} period={property.pricePeriod} size={variant === "wide" ? "large" : "card"} />
  );

  const arrow = (
    <span
      aria-hidden="true"
      className="grid size-11 shrink-0 place-items-center rounded-full border border-border transition-colors duration-500 ease-(--ease-expo) group-hover:border-foreground group-hover:bg-foreground group-hover:text-card"
    >
      <ArrowUpRightIcon className="size-4 transition-transform duration-500 ease-(--ease-expo) group-hover:rotate-45" strokeWidth={1.5} />
    </span>
  );

  const title = (
    <Link href={href} className="after:absolute after:inset-0 after:z-[1] focus-visible:outline-none">
      {property.title}
    </Link>
  );

  const focusRing = "rounded-lg has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-accent";

  if (variant === "wide") {
    return (
      <article className={cn("group relative grid gap-6 md:grid-cols-12 md:items-end md:gap-10", focusRing, className)}>
        {photo(cn("aspect-[4/3] md:col-span-7 md:aspect-[16/11]", flip && "md:order-2", imageClassName), "(min-width: 768px) 58vw, 100vw")}
        <div className={cn("flex flex-col md:col-span-5 md:pb-1", flip && "md:order-1")}>
          <h3 className="text-h2 text-balance">{title}</h3>
          <p className="mt-3 text-sm text-muted-foreground">
            {area?.name ?? "North Bali"}, {TYPE_LABEL[property.propertyType].toLowerCase()}
            {ownership && property.listingType !== "rent" ? `, ${ownership.toLowerCase()}` : ""}
          </p>
          <p className="mt-6 line-clamp-3 max-w-[52ch] text-body text-pretty text-muted-foreground">{property.summary}</p>
          <dl className="mt-8 flex divide-x divide-border border-y border-border">
            {(
              [
                ["Bedrooms", property.bedrooms !== null ? String(property.bedrooms) : null],
                ["Building", formatBuilding(property)],
                ["Land", formatLand(property)],
                ["Planned units", property.plannedUnits ? String(property.plannedUnits) : null],
              ].filter(([, v]) => v !== null) as [string, string][]
            )
              .slice(0, 3)
              .map(([label, value]) => (
              <div key={label} className="flex flex-1 flex-col-reverse gap-1 px-4 py-4 first:pl-0">
                <dt className="text-label">{label}</dt>
                <dd className="text-lg font-light tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex items-end justify-between gap-6">
            {price}
            {arrow}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className={cn("group relative flex flex-col", focusRing, className)}>
      {photo(imageClassName ?? "aspect-[4/3]", "(min-width: 1280px) 560px, (min-width: 768px) 50vw, 100vw")}
      <div className="mt-5 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-h3 text-pretty">{title}</h3>
          <p className="mt-2 text-sm text-muted-foreground">{facts.join(" · ")}</p>
        </div>
        {arrow}
      </div>
      <div className="mt-5 border-t border-border pt-4">{price}</div>
    </article>
  );
}
