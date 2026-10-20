"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowRightIcon } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { filtersToSearchParams } from "@/lib/catalog";
import type { Area, ListingType } from "@/lib/types";
import { cn } from "@/lib/utils";

const BUDGETS = [
  { value: "any", label: "Any budget" },
  { value: "1000000000", label: "Up to IDR 1 bn" },
  { value: "3000000000", label: "Up to IDR 3 bn" },
  { value: "5000000000", label: "Up to IDR 5 bn" },
  { value: "10000000000", label: "Up to IDR 10 bn" },
];

const LISTINGS = [
  ["sale", "Buy"],
  ["leasehold", "Leasehold"],
  ["rent", "Rent"],
] as const;

const fieldTrigger =
  "h-14! w-full rounded-xl border-0 bg-transparent px-4 text-left shadow-none transition-colors hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring md:rounded-full md:px-6";

/** Hero quick search: Buy/Leasehold/Rent, area and budget, sent to /properties as a query (PRD P0-1). */
export function QuickSearch({ areas, className }: { areas: Area[]; className?: string }) {
  const router = useRouter();
  const [listing, setListing] = useState<ListingType>("sale");
  const [area, setArea] = useState("any");
  const [budget, setBudget] = useState("any");
  const isRent = listing === "rent";

  function submit(e: FormEvent) {
    e.preventDefault();
    const qs = filtersToSearchParams({
      listing,
      area: area === "any" ? undefined : area,
      max: budget === "any" || isRent ? undefined : Number(budget),
    });
    router.push(`/properties?${qs.toString()}`);
  }

  return (
    <form
      onSubmit={submit}
      role="search"
      aria-label="Find a property"
      className={cn(
        "grid gap-1 rounded-2xl bg-card p-2 text-foreground shadow-soft md:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)_auto] md:items-center md:rounded-full",
        className,
      )}
    >
      <ToggleGroup
        type="single"
        value={listing}
        onValueChange={(v) => v && setListing(v as ListingType)}
        aria-label="Buy, leasehold or rent"
        className="w-full rounded-full bg-secondary p-1 md:w-auto"
      >
        {LISTINGS.map(([value, label]) => (
          <ToggleGroupItem
            key={value}
            value={value}
            className="h-11 flex-1 rounded-full px-4 text-sm font-medium text-muted-foreground transition-colors hover:bg-transparent hover:text-foreground data-[state=on]:bg-foreground data-[state=on]:text-background md:flex-none md:px-5"
          >
            {label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      <div className="border-b border-border md:border-b-0 md:border-l md:pl-1">
        <Select value={area} onValueChange={setArea}>
          <SelectTrigger aria-label="Area" className={fieldTrigger}>
            <span className="flex min-w-0 flex-col items-start leading-tight">
              <span className="text-xs text-muted-foreground">Area</span>
              <span className="truncate text-sm font-medium">
                <SelectValue />
              </span>
            </span>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="any">All of North Bali</SelectItem>
            {areas.map((a) => (
              <SelectItem key={a.slug} value={a.slug}>
                {a.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="md:border-l md:border-border md:pl-1">
        <Select value={isRent ? "any" : budget} onValueChange={setBudget} disabled={isRent}>
          <SelectTrigger aria-label="Budget" className={fieldTrigger}>
            <span className="flex min-w-0 flex-col items-start leading-tight">
              <span className="text-xs text-muted-foreground">{isRent ? "Budget (not used for rentals)" : "Budget"}</span>
              <span className="truncate text-sm font-medium">
                <SelectValue />
              </span>
            </span>
          </SelectTrigger>
          <SelectContent>
            {BUDGETS.map((b) => (
              <SelectItem key={b.value} value={b.value}>
                {b.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <button
        type="submit"
        className="group mt-1 inline-flex h-14 items-center justify-center gap-2 rounded-xl bg-primary px-8 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover md:mt-0 md:rounded-full"
      >
        Search
        <ArrowRightIcon className="size-4 transition-transform duration-500 ease-(--ease-expo) group-hover:translate-x-1" />
      </button>
    </form>
  );
}
