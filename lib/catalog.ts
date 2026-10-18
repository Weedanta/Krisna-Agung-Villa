import type { ListingType, OwnershipType, Property, PropertyType } from "./types";

export const PAGE_SIZE = 12;

export const SORTS = ["newest", "price_asc", "price_desc", "land_desc"] as const;
export type Sort = (typeof SORTS)[number];

const LISTINGS: readonly ListingType[] = ["sale", "rent", "leasehold"];
const TYPES: readonly PropertyType[] = ["villa", "land", "house"];
const OWNERSHIPS: readonly OwnershipType[] = ["freehold_shm", "leasehold", "hgb", "hak_pakai"];

export type CatalogFilters = {
  listing: ListingType | undefined;
  type: PropertyType | undefined;
  area: string | undefined;
  ownership: OwnershipType | undefined;
  min: number | undefined;
  max: number | undefined;
  beds: number | undefined;
  sort: Sort;
  page: number;
};

export type RawSearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  const v = Array.isArray(value) ? value[0] : value;
  return v === undefined || v === "" ? undefined : v;
}

function oneOf<T extends string>(value: string | undefined, allowed: readonly T[]): T | undefined {
  return value !== undefined && (allowed as readonly string[]).includes(value) ? (value as T) : undefined;
}

function positiveInt(value: string | undefined): number | undefined {
  if (value === undefined || !/^\d+$/.test(value)) return undefined;
  const n = Number(value);
  return Number.isSafeInteger(n) && n > 0 ? n : undefined;
}

export function parseFilters(params: RawSearchParams): CatalogFilters {
  const area = first(params.area);
  return {
    listing: oneOf(first(params.listing), LISTINGS),
    type: oneOf(first(params.type), TYPES),
    area: area && /^[a-z0-9-]{1,60}$/.test(area) ? area : undefined,
    ownership: oneOf(first(params.ownership), OWNERSHIPS),
    min: positiveInt(first(params.min)),
    max: positiveInt(first(params.max)),
    beds: positiveInt(first(params.beds)),
    sort: oneOf(first(params.sort), SORTS) ?? "newest",
    page: Math.max(1, positiveInt(first(params.page)) ?? 1),
  };
}

const PUBLIC_STATUSES = new Set(["published", "sold"]);

function nullsLast(a: number | null, b: number | null, dir: 1 | -1): number {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return (a - b) * dir;
}

function compare(sort: Sort) {
  return (a: Property, b: Property): number => {
    const soldA = a.status === "sold" ? 1 : 0;
    const soldB = b.status === "sold" ? 1 : 0;
    if (soldA !== soldB) return soldA - soldB;
    switch (sort) {
      case "price_asc":
        return nullsLast(a.priceIdr, b.priceIdr, 1);
      case "price_desc":
        return nullsLast(a.priceIdr, b.priceIdr, -1);
      case "land_desc":
        return nullsLast(a.landSizeM2, b.landSizeM2, -1);
      case "newest":
      default:
        return (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "");
    }
  };
}

/** Public catalog query: only published/sold listings, filtered and sorted (sold always last). */
export function applyFilters(properties: Property[], f: CatalogFilters): Property[] {
  const hasPriceBound = f.min !== undefined || f.max !== undefined;
  return properties
    .filter((p) => PUBLIC_STATUSES.has(p.status))
    .filter((p) => !f.listing || p.listingType === f.listing)
    .filter((p) => !f.type || p.propertyType === f.type)
    .filter((p) => !f.area || p.areaId === f.area)
    .filter((p) => !f.ownership || p.ownership === f.ownership)
    .filter((p) => !f.beds || (p.bedrooms ?? 0) >= f.beds)
    .filter((p) => {
      if (!hasPriceBound) return true;
      if (p.priceIdr === null) return false;
      if (f.min !== undefined && p.priceIdr < f.min) return false;
      if (f.max !== undefined && p.priceIdr > f.max) return false;
      return true;
    })
    .sort(compare(f.sort));
}

export function paginate<T>(items: T[], page: number) {
  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const current = Math.min(Math.max(1, page), pageCount);
  const start = (current - 1) * PAGE_SIZE;
  const slice = items.slice(start, start + PAGE_SIZE);
  return {
    items: slice,
    page: current,
    pageCount,
    total,
    from: total === 0 ? 0 : start + 1,
    to: start + slice.length,
  };
}

export function filtersToSearchParams(f: Partial<CatalogFilters>): URLSearchParams {
  const qs = new URLSearchParams();
  const set = (k: string, v: string | number | undefined) => {
    if (v !== undefined && v !== "") qs.set(k, String(v));
  };
  set("listing", f.listing);
  set("type", f.type);
  set("area", f.area);
  set("ownership", f.ownership);
  set("min", f.min);
  set("max", f.max);
  set("beds", f.beds);
  if (f.sort && f.sort !== "newest") set("sort", f.sort);
  if (f.page && f.page > 1) set("page", f.page);
  return qs;
}

export function hasActiveFilters(f: CatalogFilters): boolean {
  return Boolean(f.listing || f.type || f.area || f.ownership || f.min || f.max || f.beds);
}
