import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ChevronLeftIcon, ChevronRightIcon, SearchXIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHero } from "@/components/site/page-hero";
import { PropertyCard } from "@/components/site/property-card";
import { CatalogFilters } from "@/components/site/catalog-filters";
import { applyFilters, filtersToSearchParams, hasActiveFilters, paginate, parseFilters, type CatalogFilters as Filters } from "@/lib/catalog";
import { getAreas, getPublicProperties } from "@/lib/data";

export const metadata: Metadata = {
  title: "Villas & Land for Sale and Rent",
  description:
    "Browse villas and land in Lovina, Seririt, Singaraja and Munduk. Filter by budget, area, bedrooms and ownership — every listing shows its legal status and costs.",
  alternates: { canonical: "/properties" },
};

export default function PropertiesPage({ searchParams }: PageProps<"/properties">) {
  return (
    <>
      <PageHero
        eyebrow="Properties"
        title={
          <>
            Villas & land in <em className="italic">North Bali</em>
          </>
        }
        intro="Filter by budget, area and ownership. Open any listing to see its legal checklist, drive times and a full cost estimate."
      />
      <section className="section-y pt-10!">
        <div className="container-page">
          <Suspense fallback={<CatalogSkeleton />}>
            <Results searchParams={searchParams} />
          </Suspense>
        </div>
      </section>
    </>
  );
}

async function Results({ searchParams }: Pick<PageProps<"/properties">, "searchParams">) {
  const filters = parseFilters(await searchParams);
  const [all, areas] = await Promise.all([getPublicProperties(), getAreas()]);
  const matched = applyFilters(all, filters);
  const page = paginate(matched, filters.page);

  return (
    <>
      <CatalogFilters filters={filters} areas={areas} total={matched.length} />

      <p className="mt-6 text-sm text-muted-foreground" aria-live="polite">
        {page.total === 0 ? "No properties match these filters" : `${page.from}–${page.to} of ${page.total} properties`}
      </p>

      {page.total === 0 ? (
        <EmptyState filters={filters} />
      ) : (
        <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {page.items.map((p, i) => (
            <li key={p.id} className="flex">
              <PropertyCard property={p} areas={areas} priority={i < 3} className="w-full" />
            </li>
          ))}
        </ul>
      )}

      {page.pageCount > 1 && <Pagination filters={filters} page={page.page} pageCount={page.pageCount} />}
    </>
  );
}

function hrefFor(filters: Filters, patch: Partial<Filters>) {
  const qs = filtersToSearchParams({ ...filters, ...patch }).toString();
  return qs ? `/properties?${qs}` : "/properties";
}

function EmptyState({ filters }: { filters: Filters }) {
  // Suggest the single relaxation most likely to produce results (PRD user story 12).
  const suggestions: { label: string; href: string }[] = [];
  if (filters.min || filters.max) suggestions.push({ label: "Any budget", href: hrefFor(filters, { min: undefined, max: undefined, page: 1 }) });
  if (filters.area) suggestions.push({ label: "All areas", href: hrefFor(filters, { area: undefined, page: 1 }) });
  if (filters.beds) suggestions.push({ label: "Any number of bedrooms", href: hrefFor(filters, { beds: undefined, page: 1 }) });
  if (filters.ownership) suggestions.push({ label: "Any ownership", href: hrefFor(filters, { ownership: undefined, page: 1 }) });

  return (
    <div className="mt-8 flex flex-col items-center rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center">
      <SearchXIcon className="size-10 text-accent" strokeWidth={1.25} />
      <h2 className="mt-5 font-display text-[2rem] leading-tight">Nothing here — yet</h2>
      <p className="mt-3 max-w-md text-body text-muted-foreground">
        New villas often reach us before they&apos;re listed. Widen your search, or tell us what you&apos;re looking for and we&apos;ll let you know.
      </p>
      {suggestions.length > 0 && (
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {suggestions.map((s) => (
            <Button key={s.label} asChild variant="outline" size="sm">
              <Link href={s.href}>Try: {s.label}</Link>
            </Button>
          ))}
        </div>
      )}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {hasActiveFilters(filters) && (
          <Button asChild variant="ghost" size="xl">
            <Link href="/properties">Reset filters</Link>
          </Button>
        )}
        <Button asChild size="xl">
          <Link href="/contact">Tell us what you need</Link>
        </Button>
      </div>
    </div>
  );
}

function Pagination({ filters, page, pageCount }: { filters: Filters; page: number; pageCount: number }) {
  return (
    <nav aria-label="Pagination" className="mt-12 flex items-center justify-center gap-2">
      <Button asChild variant="outline" size="icon-lg" aria-disabled={page === 1} className={page === 1 ? "pointer-events-none opacity-40" : ""}>
        <Link href={hrefFor(filters, { page: page - 1 })} aria-label="Previous page">
          <ChevronLeftIcon />
        </Link>
      </Button>
      {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
        <Button key={n} asChild variant={n === page ? "default" : "ghost"} size="icon-lg">
          <Link href={hrefFor(filters, { page: n })} aria-current={n === page ? "page" : undefined}>
            {n}
          </Link>
        </Button>
      ))}
      <Button
        asChild
        variant="outline"
        size="icon-lg"
        aria-disabled={page === pageCount}
        className={page === pageCount ? "pointer-events-none opacity-40" : ""}
      >
        <Link href={hrefFor(filters, { page: page + 1 })} aria-label="Next page">
          <ChevronRightIcon />
        </Link>
      </Button>
    </nav>
  );
}

function CatalogSkeleton() {
  return (
    <div aria-hidden="true">
      <Skeleton className="h-12 w-full" />
      <Skeleton className="mt-6 h-4 w-40" />
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="overflow-hidden rounded-lg bg-card">
            <Skeleton className="aspect-[4/3] w-full rounded-none" />
            <div className="space-y-3 p-6">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
