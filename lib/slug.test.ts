import { describe, expect, it } from "vitest";
import { isValidSlug, slugify, uniqueSlug } from "./slug";

describe("slugify", () => {
  it("lowercases, strips punctuation and joins words with hyphens", () => {
    expect(slugify("Villa Sora — Ocean-View Freehold Villa in Lovina")).toBe("villa-sora-ocean-view-freehold-villa-in-lovina");
  });

  it("removes accents and apostrophes without leaving stray hyphens", () => {
    expect(slugify("  Café Müller's Villa!!  ")).toBe("cafe-mullers-villa");
  });

  it("returns an empty string when nothing usable remains", () => {
    expect(slugify("—")).toBe("");
  });

  it("caps the length at 80 characters without a trailing hyphen", () => {
    const s = slugify("a ".repeat(100));
    expect(s.length).toBeLessThanOrEqual(80);
    expect(s.endsWith("-")).toBe(false);
  });
});

describe("uniqueSlug", () => {
  it("keeps the slug when it is free", () => {
    expect(uniqueSlug("villa-sora", ["villa-tirta"])).toBe("villa-sora");
  });

  it("appends the next free number", () => {
    expect(uniqueSlug("villa-sora", ["villa-sora", "villa-sora-2"])).toBe("villa-sora-3");
  });
});

describe("isValidSlug", () => {
  it("matches the database constraint", () => {
    expect(isValidSlug("villa-sora-2")).toBe(true);
    expect(isValidSlug("Villa Sora")).toBe(false);
    expect(isValidSlug("-villa")).toBe(false);
    expect(isValidSlug("villa--sora")).toBe(false);
  });
});
