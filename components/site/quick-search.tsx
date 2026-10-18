"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { filtersToSearchParams } from "@/lib/catalog";
import type { Area, ListingType } from "@/lib/types";

const BUDGETS = [
  { value: "any", label: "Any budget" },
  { value: "1000000000", label: "Up to IDR 1 bn" },
  { value: "3000000000", label: "Up to IDR 3 bn" },
  { value: "5000000000", label: "Up to IDR 5 bn" },
  { value: "10000000000", label: "Up to IDR 10 bn" },
];

/** Hero quick search: Buy/Rent · Area · Budget → /properties with the query filled in (PRD P0-1). */
export function QuickSearch({ areas }: { areas: Area[] }) {
  const router = useRouter();
  const [listing, setListing] = useState<ListingType>("sale");
  const [area, setArea] = useState("any");
  const [budget, setBudget] = useState("any");

  function submit(e: FormEvent) {
    e.preventDefault();
    const qs = filtersToSearchParams({
      listing,
      area: area === "any" ? undefined : area,
      max: budget === "any" || listing === "rent" ? undefined : Number(budget),
    });
    router.push(`/properties?${qs.toString()}`);
  }

  return (
    <form
      onSubmit={submit}
      role="search"
      aria-label="Find a property"
      className="grid gap-3 rounded-xl bg-card/95 p-3 text-foreground shadow-soft backdrop-blur md:grid-cols-[auto_1fr_1fr_auto] md:items-center md:gap-2 md:p-2"
    >
      <ToggleGroup
        type="single"
        value={listing}
        onValueChange={(v) => v && setListing(v as ListingType)}
        aria-label="Buy or rent"
        className="w-full rounded-md bg-secondary p-1"
      >
        {(
          [
            ["sale", "Buy"],
            ["leasehold", "Leasehold"],
            ["rent", "Rent"],
          ] as const
        ).map(([value, label]) => (
          <ToggleGroupItem
            key={value}
            value={value}
            className="h-10 flex-1 rounded-sm px-4 text-sm font-semibold data-[state=on]:bg-card data-[state=on]:text-primary data-[state=on]:shadow-sm"
          >
            {label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      <Select value={area} onValueChange={setArea}>
        <SelectTrigger aria-label="Area" className="h-12! w-full border-border bg-card px-4">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="any">All areas</SelectItem>
          {areas.map((a) => (
            <SelectItem key={a.slug} value={a.slug}>
              {a.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={listing === "rent" ? "any" : budget} onValueChange={setBudget} disabled={listing === "rent"}>
        <SelectTrigger aria-label="Budget" className="h-12! w-full border-border bg-card px-4">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {BUDGETS.map((b) => (
            <SelectItem key={b.value} value={b.value}>
              {b.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Button type="submit" size="xl" className="w-full md:w-auto">
        <SearchIcon />
        Search
      </Button>
    </form>
  );
}
