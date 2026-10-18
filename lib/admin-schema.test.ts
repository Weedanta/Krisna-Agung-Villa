import { describe, expect, it } from "vitest";
import { parsePropertyInput, parseSettingsInput } from "./admin-schema";

const minimal = {
  title: "Villa Sora",
  slug: "villa-sora",
  propertyType: "villa",
  listingType: "sale",
  status: "draft",
};

describe("parsePropertyInput", () => {
  it("fills safe defaults for a minimal draft", () => {
    const r = parsePropertyInput(minimal);
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.priceIdr).toBeNull();
      expect(r.data.pricePeriod).toBe("total");
      expect(r.data.legalDocs).toEqual([]);
      expect(r.data.amenities).toEqual([]);
      expect(r.data.isFeatured).toBe(false);
    }
  });

  it("coerces numeric strings and treats empty strings as null", () => {
    const r = parsePropertyInput({ ...minimal, priceIdr: "6500000000", bedrooms: "3", landSizeM2: "", lat: "-8.1592" });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.priceIdr).toBe(6_500_000_000);
      expect(r.data.bedrooms).toBe(3);
      expect(r.data.landSizeM2).toBeNull();
      expect(r.data.lat).toBeCloseTo(-8.1592);
    }
  });

  it("rejects an invalid slug, a negative price and an unknown status", () => {
    const r = parsePropertyInput({ ...minimal, slug: "Villa Sora", priceIdr: "-5", status: "live" });
    expect(r.success).toBe(false);
    if (!r.success) expect(Object.keys(r.fieldErrors).sort()).toEqual(["priceIdr", "slug", "status"]);
  });

  it("drops blank repeater rows and validates the rest", () => {
    const r = parsePropertyInput({
      ...minimal,
      legalDocs: [
        { doc: "SHM", status: "available" },
        { doc: "  ", status: "unknown" },
      ],
      nearby: [
        { place: "Lovina Beach", kind: "beach", minutes: "5" },
        { place: "", kind: "town", minutes: "" },
      ],
      extraCosts: [{ item: "", estimate: "" }],
    });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.legalDocs).toEqual([{ doc: "SHM", status: "available" }]);
      expect(r.data.nearby).toEqual([{ place: "Lovina Beach", kind: "beach", minutes: 5 }]);
      expect(r.data.extraCosts).toEqual([]);
    }
  });

  it("requires a title", () => {
    const r = parsePropertyInput({ ...minimal, title: "  " });
    expect(r.success).toBe(false);
    if (!r.success) expect(r.fieldErrors.title).toBeDefined();
  });
});

describe("parseSettingsInput", () => {
  const base = {
    companyName: "Villa Krisna Agung",
    tagline: "t",
    nib: "1",
    foundedYear: "2014",
    whatsapp: "+62 812-3456-7890",
    email: "hello@example.com",
    address: "Lovina",
    serviceHours: "08:00–20:00",
    responsePromise: "Usually replies within 2 hours",
    fxEUR: "0.0000565",
    fxUSD: "0.0000615",
    fxAUD: "0.0000935",
    fxUpdatedAt: "2026-10-12",
    heroHeadline: "Your quiet place in",
    heroEmphasis: "North Bali",
    heroSubheadline: "s",
    heroImageUrl: "",
  };

  it("normalises the WhatsApp number and builds fx rates", () => {
    const r = parseSettingsInput(base);
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.whatsapp).toBe("6281234567890");
      expect(r.data.fxRates).toEqual({ EUR: 0.0000565, USD: 0.0000615, AUD: 0.0000935, updatedAt: "2026-10-12" });
    }
  });

  it("rejects a non-positive exchange rate and an invalid WhatsApp number", () => {
    const r = parseSettingsInput({ ...base, fxEUR: "0", whatsapp: "12" });
    expect(r.success).toBe(false);
    if (!r.success) expect(Object.keys(r.fieldErrors).sort()).toEqual(["fxEUR", "whatsapp"]);
  });
});
