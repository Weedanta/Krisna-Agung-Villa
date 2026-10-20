"use client";

import { useRouter } from "next/navigation";
import { useTransition, type ReactNode } from "react";
import { SlidersHorizontalIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger, SheetClose } from "@/components/ui/sheet";
import { filtersToSearchParams, type CatalogFilters as Filters, type Sort } from "@/lib/catalog";
import { LISTING_FILTER_LABEL, OWNERSHIP_SHORT, TYPE_LABEL } from "@/lib/labels";
import type { Area, ListingType, OwnershipType, PropertyType } from "@/lib/types";
import { cn } from "@/lib/utils";

const ANY = "any";

export const BUDGET_RANGES = [
  { value: "0-1000000000", label: "Under IDR 1 bn", min: undefined, max: 1_000_000_000 },
  { value: "1000000000-3000000000", label: "IDR 1 to 3 bn", min: 1_000_000_000, max: 3_000_000_000 },
  { value: "3000000000-5000000000", label: "IDR 3 to 5 bn", min: 3_000_000_000, max: 5_000_000_000 },
  { value: "5000000000-10000000000", label: "IDR 5 to 10 bn", min: 5_000_000_000, max: 10_000_000_000 },
  { value: "10000000000-", label: "Over IDR 10 bn", min: 10_000_000_000, max: undefined },
] as const;

const SORT_LABEL: Record<Sort, string> = {
  newest: "Newest first",
  price_asc: "Price, low to high",
  price_desc: "Price, high to low",
  land_desc: "Largest land",
};

const BEDS: [string, string][] = [
  [ANY, "Any bedrooms"],
  ["1", "1+ bedrooms"],
  ["2", "2+ bedrooms"],
  ["3", "3+ bedrooms"],
  ["4", "4+ bedrooms"],
];

function budgetValue(f: Filters): string {
  const match = BUDGET_RANGES.find((b) => b.min === f.min && b.max === f.max);
  if (match) return match.value;
  if (f.max && !f.min) return `0-${f.max}`;
  if (f.min || f.max) return `${f.min ?? 0}-${f.max ?? ""}`;
  return ANY;
}

/**
 * URL-driven catalog filters (PRD P0-1). Desktop: one sticky bar under the floating header.
 * Mobile: a compact sticky bar that opens a bottom sheet. Active filters show as removable chips.
 */
export function CatalogFilters({
  filters,
  areas,
  total,
  summary,
}: {
  filters: Filters;
  areas: Area[];
  total: number;
  /** Result count line rendered beside the active-filter chips. */
  summary?: ReactNode;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function go(next: Partial<Filters>) {
    const qs = filtersToSearchParams(next).toString();
    startTransition(() => router.push(qs ? `/properties?${qs}` : "/properties", { scroll: false }));
  }

  function update(patch: Partial<Filters>) {
    go({ ...filters, ...patch, page: 1 });
  }

  function reset() {
    go({ sort: filters.sort });
  }

  function setBudget(value: string) {
    if (value === ANY) return update({ min: undefined, max: undefined });
    const range = BUDGET_RANGES.find((b) => b.value === value);
    if (range) update({ min: range.min, max: range.max });
    else {
      const [min, max] = value.split("-").map((v) => (v ? Number(v) : undefined));
      update({ min: min || undefined, max });
    }
  }

  const budget = budgetValue(filters);
  const customBudget = budget !== ANY && !BUDGET_RANGES.some((b) => b.value === budget);
  const areaName = areas.find((a) => a.slug === filters.area)?.name;

  const chips = [
    filters.listing && { label: LISTING_FILTER_LABEL[filters.listing], patch: { listing: undefined } },
    filters.type && { label: TYPE_LABEL[filters.type], patch: { type: undefined } },
    filters.area && { label: areaName ?? filters.area, patch: { area: undefined } },
    budget !== ANY && {
      label: BUDGET_RANGES.find((b) => b.value === budget)?.label ?? "Custom budget",
      patch: { min: undefined, max: undefined },
    },
    filters.beds && { label: `${filters.beds}+ bedrooms`, patch: { beds: undefined } },
    filters.ownership && { label: OWNERSHIP_SHORT[filters.ownership], patch: { ownership: undefined } },
  ].filter(Boolean) as { label: string; patch: Partial<Filters> }[];

  const selects = (layout: "bar" | "stack") => (
    <>
      <FilterSelect
        layout={layout}
        label="Type"
        value={filters.type ?? ANY}
        onChange={(v) => update({ type: v === ANY ? undefined : (v as PropertyType) })}
        options={[[ANY, "All types"], ...Object.entries(TYPE_LABEL)]}
      />
      <FilterSelect
        layout={layout}
        label="Area"
        value={filters.area ?? ANY}
        onChange={(v) => update({ area: v === ANY ? undefined : v })}
        options={[[ANY, "All areas"], ...areas.map((a) => [a.slug, a.name] as [string, string])]}
      />
      <FilterSelect
        layout={layout}
        label="Budget"
        value={budget}
        onChange={setBudget}
        options={[
          [ANY, "Any budget"],
          ...BUDGET_RANGES.map((b) => [b.value, b.label] as [string, string]),
          ...(customBudget ? [[budget, "Custom budget"] as [string, string]] : []),
        ]}
      />
      <FilterSelect
        layout={layout}
        label="Bedrooms"
        value={filters.beds ? String(filters.beds) : ANY}
        onChange={(v) => update({ beds: v === ANY ? undefined : Number(v) })}
        options={BEDS}
      />
      <FilterSelect
        layout={layout}
        label="Ownership"
        value={filters.ownership ?? ANY}
        onChange={(v) => update({ ownership: v === ANY ? undefined : (v as OwnershipType) })}
        options={[[ANY, "Any ownership"], ...Object.entries(OWNERSHIP_SHORT)]}
      />
    </>
  );

  return (
    <>
      {/* Direct child of the results container, so it stays stuck for the whole list. */}
      <div className="sticky top-[4.75rem] z-30 md:top-[5.75rem]" aria-busy={pending}>
        <div className="relative rounded-xl border border-border/80 bg-card/90 shadow-soft backdrop-blur-xl">
          {/* Desktop bar */}
          <div className="hidden items-stretch lg:flex">
            <ListingSwitch value={filters.listing} onChange={(listing) => update({ listing })} className="border-r border-border p-2" />
            <div className="grid min-w-0 flex-1 grid-cols-5 divide-x divide-border">{selects("bar")}</div>
          </div>

          {/* Mobile bar */}
          <div className="flex items-center gap-2 p-2 lg:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" className="h-11 flex-1 justify-start gap-2.5 px-3 text-sm font-medium">
                  <SlidersHorizontalIcon className="size-4" strokeWidth={1.5} />
                  Filters
                  {chips.length > 0 && (
                    <span className="grid size-6 place-items-center rounded-full bg-foreground text-xs text-card tabular-nums">{chips.length}</span>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side="bottom" className="max-h-[88svh] gap-0 rounded-t-2xl bg-background">
                <SheetHeader className="px-5 pt-6 pb-4">
                  <SheetTitle className="text-h3 font-normal">Filter properties</SheetTitle>
                  <SheetDescription>{total === 1 ? "1 property matches right now" : `${total} properties match right now`}</SheetDescription>
                </SheetHeader>
                <div className="grid gap-3 overflow-y-auto px-5 pb-2">
                  <ListingSwitch value={filters.listing} onChange={(listing) => update({ listing })} className="rounded-lg border border-border bg-card p-1.5" stretch />
                  {selects("stack")}
                </div>
                <div className="grid grid-cols-2 gap-2 border-t border-border p-5">
                  <Button variant="outline" size="xl" onClick={reset} disabled={chips.length === 0}>
                    Reset
                  </Button>
                  <SheetClose asChild>
                    <Button size="xl">{total === 1 ? "Show 1 result" : `Show ${total} results`}</Button>
                  </SheetClose>
                </div>
              </SheetContent>
            </Sheet>
            <span aria-hidden="true" className="h-6 w-px bg-border" />
            <SortSelect value={filters.sort} onChange={(sort) => update({ sort })} compact />
          </div>

          {pending && (
            <span aria-hidden="true" className="absolute inset-x-6 -bottom-px h-px animate-pulse bg-foreground" />
          )}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {summary}
          {chips.map((c) => (
            <button
              key={c.label}
              type="button"
              onClick={() => update(c.patch)}
              aria-label={`Remove filter: ${c.label}`}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm transition-colors hover:border-foreground"
            >
              {c.label}
              <XIcon className="size-3.5 text-muted-foreground" aria-hidden="true" />
            </button>
          ))}
          {chips.length > 1 && (
            <button type="button" onClick={reset} className="link-draw ml-1 inline-flex h-11 items-center text-sm text-accent">
              Clear all
            </button>
          )}
        </div>
        <div className="hidden items-center gap-3 lg:flex">
          <span aria-hidden="true" className="text-sm text-muted-foreground">
            Sort by
          </span>
          <SortSelect value={filters.sort} onChange={(sort) => update({ sort })} />
        </div>
      </div>
    </>
  );
}

function ListingSwitch({
  value,
  onChange,
  className,
  stretch = false,
}: {
  value: ListingType | undefined;
  onChange: (v: ListingType | undefined) => void;
  className?: string;
  stretch?: boolean;
}) {
  const options: [ListingType | undefined, string][] = [[undefined, "All"], ...(Object.entries(LISTING_FILTER_LABEL) as [ListingType, string][])];
  return (
    <div role="group" aria-label="Buy or rent" className={cn("flex gap-1", stretch && "grid grid-cols-4", className)}>
      {options.map(([key, label]) => {
        const active = value === key;
        return (
          <button
            key={label}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(key)}
            className={cn(
              "h-12 rounded-lg px-4 text-sm transition-colors duration-300",
              active ? "bg-foreground text-card" : "text-foreground/80 hover:bg-secondary hover:text-foreground",
            )}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

function SortSelect({ value, onChange, compact = false }: { value: Sort; onChange: (v: Sort) => void; compact?: boolean }) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as Sort)}>
      <SelectTrigger
        aria-label="Sort by"
        className={cn(
          "h-11! border-transparent bg-transparent text-sm shadow-none hover:bg-secondary",
          compact ? "w-auto max-w-[11rem] px-3" : "w-52 border-border bg-card px-4",
        )}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end">
        {(Object.keys(SORT_LABEL) as Sort[]).map((s) => (
          <SelectItem key={s} value={s}>
            {SORT_LABEL[s]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
  layout,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: [string, string][];
  layout: "bar" | "stack";
}) {
  const active = value !== ANY;
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        className={cn(
          "h-auto! w-full min-w-0 gap-3 text-left shadow-none transition-colors",
          layout === "bar"
            ? "rounded-none border-0 bg-transparent px-5 py-3 first:rounded-none hover:bg-secondary/60 focus-visible:ring-inset"
            : "rounded-lg border-border bg-card px-4 py-3",
        )}
      >
        <span className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
          <span className="inline-flex items-center gap-1.5 text-label">
            {label}
            {active && <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />}
          </span>
          <span className={cn("block w-full truncate text-[0.9375rem]", active ? "text-foreground" : "text-foreground/75")}>
            <SelectValue />
          </span>
        </span>
      </SelectTrigger>
      <SelectContent>
        {options.map(([v, l]) => (
          <SelectItem key={v} value={v}>
            {l}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
