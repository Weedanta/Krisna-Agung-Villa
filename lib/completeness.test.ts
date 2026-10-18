import { describe, expect, it } from "vitest";
import { completeness } from "./completeness";

const base = {
  listingType: "sale" as const,
  description: "",
  ownership: null,
  legalDocs: [],
  nearby: [],
  extraCosts: [],
  images: [],
  availableFrom: null,
  minimumStay: null,
  included: [],
};

const words = (n: number) => Array.from({ length: n }, () => "word").join(" ");
const img = (i: number) => ({ id: String(i), url: "", alt: "", sortOrder: i, isCover: i === 0 });

describe("completeness", () => {
  it("scores an empty listing at 0 and lists every missing answer", () => {
    const r = completeness(base, 0);
    expect(r.score).toBe(0);
    expect(r.missing).toEqual([
      "At least 8 photos",
      "Ownership type",
      "3+ legal documents with a known status",
      "4+ nearby places with drive times",
      "At least 1 extra cost estimate",
      "Description of 150+ words",
      "2+ property FAQs (or complete rental info)",
    ]);
  });

  it("scores a fully answered sale listing at 100", () => {
    const r = completeness(
      {
        ...base,
        description: words(150),
        ownership: "freehold_shm",
        legalDocs: [
          { doc: "SHM", status: "available" },
          { doc: "PBG", status: "in_progress" },
          { doc: "Zoning", status: "not_applicable" },
        ],
        nearby: [
          { place: "a", kind: "beach", minutes: 1 },
          { place: "b", kind: "airport", minutes: 1 },
          { place: "c", kind: "town", minutes: 1 },
          { place: "d", kind: "hospital", minutes: 1 },
        ],
        extraCosts: [{ item: "Notary", estimate: "1%" }],
        images: Array.from({ length: 8 }, (_, i) => img(i)),
      },
      2,
    );
    expect(r.score).toBe(100);
    expect(r.missing).toEqual([]);
  });

  it("does not count legal documents with unknown status", () => {
    const r = completeness(
      {
        ...base,
        legalDocs: [
          { doc: "SHM", status: "available" },
          { doc: "PBG", status: "unknown" },
          { doc: "Zoning", status: "unknown" },
        ],
      },
      0,
    );
    expect(r.score).toBe(0);
  });

  it("accepts complete rental info in place of FAQs for rentals", () => {
    const r = completeness(
      { ...base, listingType: "rent", availableFrom: "2026-11-01", minimumStay: "12 months", included: ["wifi"] },
      0,
    );
    expect(r.score).toBe(10);
  });
});
