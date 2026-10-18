import { describe, expect, it } from "vitest";
import { applyFilters, parseFilters, paginate, filtersToSearchParams, PAGE_SIZE } from "./catalog";
import type { Property } from "./types";

function p(overrides: Partial<Property>): Property {
  return {
    id: overrides.slug ?? "x",
    slug: "x",
    title: "X",
    summary: "",
    description: "",
    propertyType: "villa",
    listingType: "sale",
    status: "published",
    isFeatured: false,
    sortOrder: 0,
    priceIdr: 1_000_000_000,
    pricePeriod: "total",
    isNegotiable: false,
    bedrooms: 2,
    bathrooms: 2,
    buildingSizeM2: 100,
    landSizeM2: 200,
    yearBuilt: 2020,
    furnishing: "furnished",
    amenities: [],
    videoUrl: null,
    ownership: "freehold_shm",
    leaseYearsLeft: null,
    leaseExtendable: null,
    foreignEligibility: null,
    legalDocs: [],
    areaId: "lovina",
    address: null,
    lat: null,
    lng: null,
    showExactLocation: false,
    nearby: [],
    extraCosts: [],
    rentalNightlyIdr: null,
    rentalOccupancyPct: null,
    rentalSourceNote: null,
    availableFrom: null,
    minimumStay: null,
    included: [],
    seoTitle: null,
    seoDescription: null,
    publishedAt: "2026-01-01T00:00:00Z",
    createdAt: "2026-01-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
    images: [],
    ...overrides,
  };
}

describe("parseFilters", () => {
  it("returns defaults for empty params", () => {
    expect(parseFilters({})).toEqual({
      listing: undefined,
      type: undefined,
      area: undefined,
      ownership: undefined,
      min: undefined,
      max: undefined,
      beds: undefined,
      sort: "newest",
      page: 1,
    });
  });

  it("parses valid values and ignores invalid ones", () => {
    const f = parseFilters({
      listing: "rent",
      type: "castle",
      area: "lovina",
      ownership: "leasehold",
      min: "500000000",
      max: "abc",
      beds: "3",
      sort: "price_desc",
      page: "2",
    });
    expect(f.listing).toBe("rent");
    expect(f.type).toBeUndefined();
    expect(f.area).toBe("lovina");
    expect(f.ownership).toBe("leasehold");
    expect(f.min).toBe(500_000_000);
    expect(f.max).toBeUndefined();
    expect(f.beds).toBe(3);
    expect(f.sort).toBe("price_desc");
    expect(f.page).toBe(2);
  });

  it("takes the first value of repeated params and clamps page to >= 1", () => {
    const f = parseFilters({ listing: ["sale", "rent"], page: "-4" });
    expect(f.listing).toBe("sale");
    expect(f.page).toBe(1);
  });
});

describe("applyFilters", () => {
  const list = [
    p({ slug: "a", listingType: "sale", priceIdr: 900_000_000, bedrooms: 2, publishedAt: "2026-03-01T00:00:00Z", landSizeM2: 300 }),
    p({ slug: "b", listingType: "rent", priceIdr: 40_000_000, bedrooms: 3, publishedAt: "2026-05-01T00:00:00Z", landSizeM2: 500 }),
    p({ slug: "c", listingType: "sale", priceIdr: null, bedrooms: 4, areaId: "seririt", publishedAt: "2026-04-01T00:00:00Z", landSizeM2: 1000 }),
    p({ slug: "d", status: "draft" }),
    p({ slug: "e", status: "sold", priceIdr: 5_000_000_000, publishedAt: "2026-02-01T00:00:00Z" }),
  ];

  it("never returns drafts or archived listings", () => {
    const slugs = applyFilters(list, parseFilters({})).map((x) => x.slug);
    expect(slugs).not.toContain("d");
  });

  it("filters by listing type, area and minimum bedrooms", () => {
    expect(applyFilters(list, parseFilters({ listing: "sale" })).map((x) => x.slug)).toEqual(["c", "a", "e"]);
    expect(applyFilters(list, parseFilters({ area: "seririt" })).map((x) => x.slug)).toEqual(["c"]);
    expect(applyFilters(list, parseFilters({ beds: "3" })).map((x) => x.slug)).toEqual(["b", "c"]);
  });

  it("excludes price-on-request listings only when a price bound is set", () => {
    const slugs = applyFilters(list, parseFilters({ max: "1000000000" })).map((x) => x.slug);
    expect(slugs).toEqual(["b", "a"]);
  });

  it("sorts sold listings after available ones within each sort", () => {
    const slugs = applyFilters(list, parseFilters({ sort: "price_desc" })).map((x) => x.slug);
    // available first (price desc, nulls last), then sold
    expect(slugs).toEqual(["a", "b", "c", "e"]);
  });

  it("sorts by land size", () => {
    const slugs = applyFilters(list, parseFilters({ sort: "land_desc" })).map((x) => x.slug);
    expect(slugs.slice(0, 3)).toEqual(["c", "b", "a"]);
  });
});

describe("paginate", () => {
  it("returns a page slice with range info", () => {
    const items = Array.from({ length: 30 }, (_, i) => i);
    const r = paginate(items, 3);
    expect(r.items).toEqual(items.slice(PAGE_SIZE * 2));
    expect(r.from).toBe(PAGE_SIZE * 2 + 1);
    expect(r.to).toBe(30);
    expect(r.total).toBe(30);
    expect(r.pageCount).toBe(3);
  });

  it("clamps an out-of-range page to the last page", () => {
    const r = paginate([1, 2, 3], 9);
    expect(r.page).toBe(1);
    expect(r.items).toEqual([1, 2, 3]);
  });

  it("reports zero range for an empty list", () => {
    const r = paginate([], 1);
    expect(r.from).toBe(0);
    expect(r.to).toBe(0);
    expect(r.pageCount).toBe(1);
  });
});

describe("filtersToSearchParams", () => {
  it("omits defaults and keeps set values", () => {
    const qs = filtersToSearchParams({ ...parseFilters({}), listing: "sale", page: 2 });
    expect(qs.toString()).toBe("listing=sale&page=2");
  });
});
