import { describe, expect, it } from "vitest";
import { formatCampaign, GA_ID_PATTERN, PIXEL_ID_PATTERN } from "./analytics";

describe("formatCampaign", () => {
  it("joins source, medium and campaign", () => {
    expect(formatCampaign("?utm_source=instagram&utm_medium=paid&utm_campaign=ravisha-launch&x=1")).toBe("instagram / paid / ravisha-launch");
  });

  it("keeps a source on its own and ignores URLs without one", () => {
    expect(formatCampaign("?utm_source=brochure-qr")).toBe("brochure-qr");
    expect(formatCampaign("?utm_campaign=only")).toBeNull();
    expect(formatCampaign("")).toBeNull();
  });
});

describe("tracking IDs", () => {
  it("accepts only well-formed IDs, so nothing else reaches the inline scripts", () => {
    expect(GA_ID_PATTERN.test("G-AB12CD34EF")).toBe(true);
    expect(GA_ID_PATTERN.test("G-1');alert(1)//")).toBe(false);
    expect(PIXEL_ID_PATTERN.test("123456789012345")).toBe(true);
    expect(PIXEL_ID_PATTERN.test("12a")).toBe(false);
  });
});
