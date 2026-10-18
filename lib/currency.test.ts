import { describe, expect, it } from "vitest";
import { convertFromIdr, formatPrice, formatIdrShort, isCurrency } from "./currency";

const rates = { EUR: 0.0000565, USD: 0.0000615, AUD: 0.0000935, updatedAt: "2026-10-12" };

describe("convertFromIdr", () => {
  it("returns the IDR amount unchanged for IDR", () => {
    expect(convertFromIdr(6_500_000_000, "IDR", rates)).toBe(6_500_000_000);
  });

  it("converts and rounds to a tidy figure for foreign currencies", () => {
    // 6.5bn * 0.0000565 = 367,250 → rounded to nearest 1,000
    expect(convertFromIdr(6_500_000_000, "EUR", rates)).toBe(367_000);
  });

  it("rounds small amounts to the nearest 10", () => {
    // 40m * 0.0000615 = 2,460
    expect(convertFromIdr(40_000_000, "USD", rates)).toBe(2_460);
  });
});

describe("formatPrice", () => {
  it("formats IDR with Indonesian grouping and no decimals", () => {
    expect(formatPrice(6_500_000_000, "IDR")).toBe("IDR 6.500.000.000");
  });

  it("formats EUR with a symbol", () => {
    expect(formatPrice(367_000, "EUR")).toBe("€367,000");
  });

  it("formats AUD distinctly from USD", () => {
    expect(formatPrice(1000, "AUD")).toBe("A$1,000");
    expect(formatPrice(1000, "USD")).toBe("$1,000");
  });
});

describe("formatIdrShort", () => {
  it("abbreviates billions and millions", () => {
    expect(formatIdrShort(6_500_000_000)).toBe("IDR 6.5 bn");
    expect(formatIdrShort(950_000_000)).toBe("IDR 950 m");
    expect(formatIdrShort(40_000_000)).toBe("IDR 40 m");
  });
});

describe("isCurrency", () => {
  it("accepts supported codes only", () => {
    expect(isCurrency("EUR")).toBe(true);
    expect(isCurrency("GBP")).toBe(false);
    expect(isCurrency(undefined)).toBe(false);
  });
});
