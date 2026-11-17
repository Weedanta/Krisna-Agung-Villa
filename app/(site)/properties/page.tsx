import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Reveal, SplitHeading } from "@/components/motion";
import { PropertyCard } from "@/components/site/property-card";
import { applyFilters, filtersToSearchParams, hasActiveFilters, paginate, parseFilters, type CatalogFilters as Filters } from "@/lib/catalog";
import { getAreas, getPublicProperties } from "@/lib/data";
import type { Area, Property } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: "Villa Types: The Cluster Collection",
  description:
    "Altura A, Altura B, Ravisha, Vespera and Aruna: five villa clusters with private pools and rice-field, sunrise and sunset views at Lovina Sky, Lovina, North Bali.",
  path: "/properties",
});

export default function PropertiesPage({ searchParams }: PageProps<"/properties">) {
  return (
    <>
      <section className="container-page pt-14 pb-10 md:pt-20 md:pb-14">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
          <SplitHeading as="h1" trigger="load" className="text-display text-balance lg:col-span-8">
            The Cluster Collection
          </SplitHeading>
          <p className="max-w-md animate-rise text-lead text-pretty text-muted-foreground [animation-delay:300ms] lg:col-span-4 lg:justify-self-end lg:pb-3">
            Homes for different space, outlook and ownership preferences, from compact holiday villas to customisable residences.
          </p>
        </div>
      </section>
      <Suspense fallback={<CatalogSkeleton />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Results({ searchParams }: Pick<PageProps<"/properties">, "searchParams">) {
  const filters = parseFilters(await searchParams);
  const [all, areas] = await Promise.all([getPublicProperties(), getAreas()]);
  const matched = applyFilters(all, filters);
  const page = paginate(matched, filters.page);

  const summary = (
    <p className="mr-3 text-sm text-muted-foreground tabular-nums" aria-live="polite">
      {page.total === 0
        ? "No villas match these filters"
        : page.pageCount > 1
          ? `${page.from}-${page.to} of ${page.total} villa types`
          : page.total === 1
            ? "1 villa type"
            : `${page.total} villa types`}
    </p>
  );

  return (
    <div className="container-page pb-24 md:pb-32">
      <div className="flex flex-col gap-2 border-t border-border pt-6 sm:flex-row sm:items-baseline sm:justify-between">
        {summary}
        <p className="text-sm text-muted-foreground">
          Unit numbers, types and availability must be aligned with the final master plan and confirmed inventory.
        </p>
      </div>

      {page.total === 0 ? (
        <EmptyState filters={filters} />
      ) : (
        <>
          <h2 className="sr-only">Results</h2>
          <EditorialGrid items={page.items} areas={areas} />
        </>
      )}

      {page.pageCount > 1 && <Pagination filters={filters} page={page.page} pageCount={page.pageCount} />}
    </div>
  );
}

/**
 * Non-uniform rhythm: a wide lead listing, then alternating 7/5 and 5/7 rows where the narrow
 * card is taller and (on even rows) set lower. A leftover single listing closes as a wide card.
 */
function EditorialGrid({ items, areas }: { items: Property[]; areas: Area[] }) {
  const rest = items.slice(1);
  return (
    <ul className="mt-10 grid gap-x-8 gap-y-16 md:mt-14 md:grid-cols-12 md:gap-y-24">
      <Reveal as="li" y={40} className="md:col-span-12">
        <PropertyCard property={items[0]} areas={areas} priority variant="wide" />
      </Reveal>
      {rest.map((p, r) => {
        const row = Math.floor(r / 2);
        const pos = r % 2;
        const lastAlone = r === rest.length - 1 && pos === 0;
        if (lastAlone) {
          return (
            <Reveal as="li" key={p.id} y={40} className="md:col-span-12">
              <PropertyCard property={p} areas={areas} variant="wide" flip />
            </Reveal>
          );
        }
        const wideFirst = row % 2 === 0;
        const isWide = pos === 0 ? wideFirst : !wideFirst;
        return (
          <Reveal
            as="li"
            key={p.id}
            y={48}
            delay={pos * 0.12}
            className={cn(isWide ? "md:col-span-7" : "md:col-span-5", !isWide && wideFirst && "md:mt-28")}
          >
            <PropertyCard
              property={p}
              areas={areas}
              priority={r < 2}
              imageClassName={isWide ? "aspect-[4/3]" : "aspect-[4/5]"}
              sizes={isWide ? "(min-width: 768px) 58vw, 100vw" : "(min-width: 768px) 42vw, 100vw"}
            />
          </Reveal>
        );
      })}
    </ul>
  );
}

function hrefFor(filters: Filters, patch: Partial<Filters>) {
  const qs = filtersToSearchParams({ ...filters, ...patch }).toString();
  return qs ? `/properties?${qs}` : "/properties";
}

function EmptyState({ filters }: { filters: Filters }) {
  // Suggest the relaxations most likely to produce results (PRD user story 12).
  const suggestions: { label: string; href: string }[] = [];
  if (filters.min || filters.max) suggestions.push({ label: "Any budget", href: hrefFor(filters, { min: undefined, max: undefined, page: 1 }) });
  if (filters.area) suggestions.push({ label: "All areas", href: hrefFor(filters, { area: undefined, page: 1 }) });
  if (filters.beds) suggestions.push({ label: "Any number of bedrooms", href: hrefFor(filters, { beds: undefined, page: 1 }) });
  if (filters.ownership) suggestions.push({ label: "Any ownership", href: hrefFor(filters, { ownership: undefined, page: 1 }) });
  if (filters.type) suggestions.push({ label: "All property types", href: hrefFor(filters, { type: undefined, page: 1 }) });

  return (
    <Reveal className="mt-14 grid gap-10 border-t border-border pt-12 md:mt-20 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <h2 className="text-h2 text-balance">Nothing matches these filters</h2>
        <p className="mt-5 max-w-xl text-lead text-pretty text-muted-foreground">
          Widen the search, or tell our sales team what you are looking for and we will suggest the villa type that best suits you.
        </p>
      </div>
      <div className="flex flex-col gap-8 lg:col-span-5 lg:pt-2">
        {suggestions.length > 0 && (
          <div>
            <p className="text-sm text-muted-foreground">Try widening one filter</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {suggestions.map((s) => (
                <li key={s.label}>
                  <Link
                    href={s.href}
                    scroll={false}
                    className="inline-flex h-11 items-center rounded-full border border-border bg-card px-4 text-sm transition-colors hover:border-foreground"
                  >
                    {s.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="flex flex-wrap gap-3">
          <Button asChild size="xl">
            <Link href="/contact">Tell us what you need</Link>
          </Button>
          {hasActiveFilters(filters) && (
            <Button asChild variant="outline" size="xl">
              <Link href="/properties">Reset filters</Link>
            </Button>
          )}
        </div>
      </div>
    </Reveal>
  );
}

function Pagination({ filters, page, pageCount }: { filters: Filters; page: number; pageCount: number }) {
  const edge = "inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm transition-colors";
  return (
    <nav aria-label="Pagination" className="mt-20 flex items-center justify-between gap-4 border-t border-border pt-8">
      {page > 1 ? (
        <Link href={hrefFor(filters, { page: page - 1 })} className={cn(edge, "hover:bg-secondary")} rel="prev">
          <ArrowLeftIcon className="size-4" strokeWidth={1.5} aria-hidden="true" /> Previous
        </Link>
      ) : (
        <span aria-disabled="true" className={cn(edge, "text-muted-foreground/60")}>
          <ArrowLeftIcon className="size-4" strokeWidth={1.5} aria-hidden="true" /> Previous
        </span>
      )}
      <ul className="flex items-center gap-1">
        {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
          <li key={n}>
            <Link
              href={hrefFor(filters, { page: n })}
              aria-current={n === page ? "page" : undefined}
              aria-label={`Page ${n}`}
              className={cn(
                "grid size-11 place-items-center rounded-full text-sm tabular-nums transition-colors",
                n === page ? "bg-foreground text-card" : "hover:bg-secondary",
              )}
            >
              {n}
            </Link>
          </li>
        ))}
      </ul>
      {page < pageCount ? (
        <Link href={hrefFor(filters, { page: page + 1 })} className={cn(edge, "hover:bg-secondary")} rel="next">
          Next <ArrowRightIcon className="size-4" strokeWidth={1.5} aria-hidden="true" />
        </Link>
      ) : (
        <span aria-disabled="true" className={cn(edge, "text-muted-foreground/60")}>
          Next <ArrowRightIcon className="size-4" strokeWidth={1.5} aria-hidden="true" />
        </span>
      )}
    </nav>
  );
}

function CatalogSkeleton() {
  return (
    <div className="container-page pb-24" aria-hidden="true">
      <Skeleton className="h-[4.25rem] w-full rounded-xl" />
      <Skeleton className="mt-6 h-4 w-32" />
      <div className="mt-14 grid gap-10 md:grid-cols-12">
        <Skeleton className="aspect-[16/11] w-full rounded-lg md:col-span-7" />
        <div className="space-y-4 md:col-span-5 md:self-end">
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-8 w-40" />
        </div>
        <Skeleton className="aspect-[4/3] w-full rounded-lg md:col-span-7" />
        <Skeleton className="aspect-[4/5] w-full rounded-lg md:col-span-5 md:mt-28" />
      </div>
    </div>
  );
}
