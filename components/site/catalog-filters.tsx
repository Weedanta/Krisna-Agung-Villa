"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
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
  { value: "1000000000-3000000000", label: "IDR 1–3 bn", min: 1_000_000_000, max: 3_000_000_000 },
  { value: "3000000000-5000000000", label: "IDR 3–5 bn", min: 3_000_000_000, max: 5_000_000_000 },
  { value: "5000000000-10000000000", label: "IDR 5–10 bn", min: 5_000_000_000, max: 10_000_000_000 },
  { value: "10000000000-", label: "Over IDR 10 bn", min: 10_000_000_000, max: undefined },
] as const;

const SORT_LABEL: Record<Sort, string> = {
  newest: "Newest",
  price_asc: "Price: low to high",
  price_desc: "Price: high to low",
  land_desc: "Largest land",
};

function budgetValue(f: Filters): string {
  const match = BUDGET_RANGES.find((b) => b.min === f.min && b.max === f.max);
  if (match) return match.value;
  if (f.max && !f.min) return `0-${f.max}`;
  return ANY;
}

export function CatalogFilters({ filters, areas, total }: { filters: Filters; areas: Area[]; total: number }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function update(patch: Partial<Filters>) {
    const next = { ...filters, ...patch, page: 1 };
    const qs = filtersToSearchParams(next).toString();
    startTransition(() => router.push(qs ? `/properties?${qs}` : "/properties", { scroll: false }));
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

  const activeCount = [filters.listing, filters.type, filters.area, filters.ownership, filters.min || filters.max, filters.beds].filter(Boolean).length;

  const controls = (
    <>
      <FilterSelect
        label="Buy or rent"
        value={filters.listing ?? ANY}
        onChange={(v) => update({ listing: v === ANY ? undefined : (v as ListingType) })}
        options={[[ANY, "Buy or rent"], ...Object.entries(LISTING_FILTER_LABEL)]}
      />
      <FilterSelect
        label="Property type"
        value={filters.type ?? ANY}
        onChange={(v) => update({ type: v === ANY ? undefined : (v as PropertyType) })}
        options={[[ANY, "All types"], ...Object.entries(TYPE_LABEL)]}
      />
      <FilterSelect
        label="Area"
        value={filters.area ?? ANY}
        onChange={(v) => update({ area: v === ANY ? undefined : v })}
        options={[[ANY, "All areas"], ...areas.map((a) => [a.slug, a.name] as [string, string])]}
      />
      <FilterSelect
        label="Budget"
        value={budgetValue(filters)}
        onChange={setBudget}
        options={[
          [ANY, "Any budget"],
          ...BUDGET_RANGES.map((b) => [b.value, b.label] as [string, string]),
          ...(budgetValue(filters) !== ANY && !BUDGET_RANGES.some((b) => b.value === budgetValue(filters))
            ? [[budgetValue(filters), "Custom budget"] as [string, string]]
            : []),
        ]}
      />
      <FilterSelect
        label="Bedrooms"
        value={filters.beds ? String(filters.beds) : ANY}
        onChange={(v) => update({ beds: v === ANY ? undefined : Number(v) })}
        options={[
          [ANY, "Any bedrooms"],
          ["1", "1+ bedrooms"],
          ["2", "2+ bedrooms"],
          ["3", "3+ bedrooms"],
          ["4", "4+ bedrooms"],
        ]}
      />
      <FilterSelect
        label="Ownership"
        value={filters.ownership ?? ANY}
        onChange={(v) => update({ ownership: v === ANY ? undefined : (v as OwnershipType) })}
        options={[[ANY, "Any ownership"], ...Object.entries(OWNERSHIP_SHORT)]}
      />
    </>
  );

  return (
    <div className={cn("transition-opacity", pending && "opacity-60")} aria-busy={pending}>
      {/* Desktop */}
      <div className="hidden grid-cols-6 gap-2 lg:grid">{controls}</div>

      {/* Mobile */}
      <div className="lg:hidden">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="xl" className="w-full justify-between bg-card">
              <span className="inline-flex items-center gap-2">
                <SlidersHorizontalIcon /> Filters
              </span>
              {activeCount > 0 && <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">{activeCount}</span>}
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="max-h-[85svh] rounded-t-2xl bg-background">
            <SheetHeader>
              <SheetTitle className="font-display text-[2rem] font-normal">Filter properties</SheetTitle>
              <SheetDescription>{total} matching right now</SheetDescription>
            </SheetHeader>
            <div className="grid gap-3 overflow-y-auto px-4">{controls}</div>
            <div className="grid grid-cols-2 gap-2 p-4">
              <Button variant="ghost" size="xl" onClick={() => startTransition(() => router.push("/properties", { scroll: false }))}>
                Reset
              </Button>
              <SheetClose asChild>
                <Button size="xl">Show {total} results</Button>
              </SheetClose>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {activeCount > 0 && (
            <Button variant="ghost" size="sm" onClick={() => startTransition(() => router.push("/properties", { scroll: false }))}>
              <XIcon /> Clear filters
            </Button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Sort</span>
          <Select value={filters.sort} onValueChange={(v) => update({ sort: v as Sort })}>
            <SelectTrigger aria-label="Sort by" className="h-10! w-48 bg-card">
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
        </div>
      </div>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: [string, string][];
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className={cn("h-12! w-full bg-card px-4", value !== ANY && "border-primary text-primary")}>
        <SelectValue />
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
