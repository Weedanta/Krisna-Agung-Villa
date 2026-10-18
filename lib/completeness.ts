import type { Property } from "./types";

export type CompletenessInput = Pick<
  Property,
  | "listingType"
  | "description"
  | "ownership"
  | "legalDocs"
  | "nearby"
  | "extraCosts"
  | "images"
  | "availableFrom"
  | "minimumStay"
  | "included"
>;

type Check = { label: string; weight: number; ok: (p: CompletenessInput, faqCount: number) => boolean };

const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

// Weights from PRD §12 — each check maps to a visitor question that the page must answer.
const CHECKS: Check[] = [
  { label: "At least 8 photos", weight: 20, ok: (p) => p.images.length >= 8 },
  { label: "Ownership type", weight: 15, ok: (p) => p.ownership !== null },
  {
    label: "3+ legal documents with a known status",
    weight: 20,
    ok: (p) => p.legalDocs.filter((d) => d.status !== "unknown").length >= 3,
  },
  { label: "4+ nearby places with drive times", weight: 15, ok: (p) => p.nearby.length >= 4 },
  { label: "At least 1 extra cost estimate", weight: 10, ok: (p) => p.extraCosts.length >= 1 },
  { label: "Description of 150+ words", weight: 10, ok: (p) => wordCount(p.description) >= 150 },
  {
    label: "2+ property FAQs (or complete rental info)",
    weight: 10,
    ok: (p, faqCount) =>
      faqCount >= 2 ||
      (p.listingType === "rent" && Boolean(p.availableFrom) && Boolean(p.minimumStay) && p.included.length > 0),
  },
];

export const PUBLISH_WARNING_THRESHOLD = 70;

export function completeness(p: CompletenessInput, faqCount: number): { score: number; missing: string[] } {
  let score = 0;
  const missing: string[] = [];
  for (const check of CHECKS) {
    if (check.ok(p, faqCount)) score += check.weight;
    else missing.push(check.label);
  }
  return { score, missing };
}
