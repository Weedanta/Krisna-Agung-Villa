import Image from "next/image";
import Link from "next/link";
import { ArrowUpRightIcon } from "lucide-react";
import { StackCards } from "@/components/motion/stack-cards";
import { Price } from "@/components/site/currency";
import { formatBuilding, formatLand, LISTING_LABEL, ownershipBadge } from "@/lib/labels";
import type { Area, Property } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Featured listings as wide editorial cards that stack while scrolling (md+); a plain list on phones. */
export function FeaturedStack({ properties, areas }: { properties: Property[]; areas: Area[] }) {
  return (
    <StackCards top={96}>
      {properties.map((p, i) => (
        <FeaturedCard key={p.id} property={p} area={areas.find((a) => a.slug === p.areaId)} flip={i % 2 === 1} priority={i === 0} />
      ))}
    </StackCards>
  );
}

function FeaturedCard({ property: p, area, flip, priority }: { property: Property; area?: Area; flip: boolean; priority: boolean }) {
  const cover = p.images[0];
  const ownership = p.listingType === "sale" ? ownershipBadge(p) : null;
  const building = formatBuilding(p);
  const facts = (
    [
      p.bedrooms !== null && { label: "Bedrooms", value: String(p.bedrooms) },
      building && { label: "Building", value: building },
      p.landSizeM2 !== null && { label: "Land", value: formatLand(p)! },
      p.plannedUnits && { label: "Planned units", value: String(p.plannedUnits) },
    ].filter(Boolean) as { label: string; value: string }[]
  ).slice(0, 3);

  return (
    <article className="group relative grid overflow-hidden rounded-2xl bg-card shadow-soft has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring md:h-[min(38rem,calc(100svh-8rem))] md:grid-cols-12">
      <div className={cn("relative aspect-[4/3] overflow-hidden md:col-span-7 md:aspect-auto", flip && "md:order-2")}>
        {cover && (
          <Image
            src={cover.url}
            alt={cover.alt || p.title}
            fill
            priority={priority}
            sizes="(min-width: 768px) 58vw, 100vw"
            className="object-cover transition-transform duration-700 ease-(--ease-expo) group-hover:scale-[1.04]"
          />
        )}
      </div>

      <div className="flex flex-col p-6 sm:p-8 md:col-span-5 lg:p-12">
        <p className="text-sm text-muted-foreground">
          {area?.name ?? "North Bali"}
          <span aria-hidden="true" className="mx-2 text-border">
            /
          </span>
          {ownership ?? LISTING_LABEL[p.listingType]}
        </p>
        <h3 className="mt-3 text-h3 text-pretty lg:text-h2">
          <Link href={`/properties/${p.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {p.title}
          </Link>
        </h3>
        <p className="mt-4 line-clamp-3 text-body text-muted-foreground lg:line-clamp-2">{p.summary}</p>

        <div className="mt-8 md:mt-auto">
          {facts.length > 0 && (
            <dl className="grid grid-cols-3 gap-4 border-t border-border pt-5">
              {facts.map((f) => (
                <div key={f.label}>
                  <dt className="text-label">{f.label}</dt>
                  <dd className="mt-1 text-lg tabular-nums">{f.value}</dd>
                </div>
              ))}
            </dl>
          )}
          <div className="mt-6 flex items-end justify-between gap-4 border-t border-border pt-5">
            <Price idr={p.priceIdr} period={p.pricePeriod} />
            <span
              aria-hidden="true"
              className="grid size-12 shrink-0 place-items-center rounded-full border border-border transition-colors duration-500 group-hover:border-foreground group-hover:bg-foreground group-hover:text-background"
            >
              <ArrowUpRightIcon className="size-4" />
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
