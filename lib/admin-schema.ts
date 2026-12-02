import { z } from "zod";
import { isValidSlug } from "./slug";
import { normalizePhone } from "./whatsapp";
import type { FxRates, Property, SiteSettings } from "./types";

// Form values arrive as strings; these helpers turn "" into null and numeric strings into numbers.
const blankToNull = (v: unknown) => (v === "" || v === undefined ? null : v);
const nullableInt = (opts: { min?: number; max?: number } = {}) =>
  z.preprocess(
    blankToNull,
    z.coerce
      .number()
      .int("Must be a whole number")
      .min(opts.min ?? 0, `Must be at least ${opts.min ?? 0}`)
      .max(opts.max ?? Number.MAX_SAFE_INTEGER)
      .nullable(),
  );
const nullableNumber = (min = 0) => z.preprocess(blankToNull, z.coerce.number().min(min).nullable());
const nullableText = (max = 2000) =>
  z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? null : v ?? null), z.string().trim().max(max).nullable());
const bool = z.preprocess((v) => v === true || v === "true" || v === "on", z.boolean());
const nullableBool = z.preprocess((v) => (v === "" || v === null || v === undefined ? null : v === true || v === "true"), z.boolean().nullable());
const isoDate = z.preprocess(blankToNull, z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD").nullable());
const stringList = z.preprocess((v) => (Array.isArray(v) ? v.filter((s) => typeof s === "string" && s.trim()) : []), z.array(z.string()));

/** Keeps only repeater rows whose key field is filled in. */
function rows<T extends z.ZodTypeAny>(item: T, key: string) {
  return z.preprocess(
    (v) => (Array.isArray(v) ? v.filter((r) => r && typeof r === "object" && String((r as Record<string, unknown>)[key] ?? "").trim() !== "") : []),
    z.array(item),
  );
}

const legalDoc = z.object({
  doc: z.string().trim().min(1).max(120),
  status: z.enum(["available", "in_progress", "not_applicable", "unknown"]),
  note: z.preprocess((v) => (typeof v === "string" && v.trim() ? v.trim() : undefined), z.string().max(300).optional()),
});
const nearby = z.object({
  place: z.string().trim().min(1).max(120),
  kind: z.enum(["beach", "airport", "town", "hospital", "market", "restaurant", "school", "other"]),
  minutes: z.coerce.number().int().positive("Drive time must be at least 1 minute").max(600),
});
const extraCost = z.object({
  item: z.string().trim().min(1).max(120),
  estimate: z.string().trim().min(1, "Add an estimate").max(120),
  note: z.preprocess((v) => (typeof v === "string" && v.trim() ? v.trim() : undefined), z.string().max(300).optional()),
});

export const propertyInputSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(1, "Add a title").max(160),
  slug: z.string().trim().refine(isValidSlug, "Use lowercase letters, numbers and single hyphens"),
  summary: z.string().trim().max(300).default(""),
  description: z.string().max(20000).default(""),
  propertyType: z.enum(["villa", "land", "house"]),
  listingType: z.enum(["sale", "rent", "leasehold"]),
  status: z.enum(["draft", "published", "sold", "archived"], { message: "Choose a status" }),
  isFeatured: bool.default(false),
  sortOrder: z.preprocess(blankToNull, z.coerce.number().int().nullable()).transform((v) => v ?? 0),

  priceIdr: z.preprocess(blankToNull, z.coerce.number().int().positive("Price must be positive").nullable()),
  pricePeriod: z.enum(["total", "per_month", "per_year"]).default("total"),
  isNegotiable: bool.default(false),

  bedrooms: nullableInt({ max: 50 }),
  bathrooms: nullableInt({ max: 50 }),
  buildingSizeM2: nullableNumber(),
  landSizeM2: nullableNumber(),
  landSizeFrom: bool.default(false),
  buildingSizeNote: nullableText(80),
  plannedUnits: nullableInt({ max: 1000 }),
  character: nullableText(160),
  yearBuilt: nullableInt({ min: 1900, max: 2100 }),
  furnishing: z.preprocess(blankToNull, z.enum(["furnished", "semi", "unfurnished"]).nullable()),
  amenities: stringList,
  videoUrl: z.preprocess(blankToNull, z.url("Use a full https:// link").nullable()),

  ownership: z.preprocess(blankToNull, z.enum(["freehold_shm", "leasehold", "hgb", "hak_pakai"]).nullable()),
  leaseYearsLeft: nullableInt({ max: 99 }),
  leaseExtendable: nullableBool,
  foreignEligibility: nullableText(1000),

  legalDocs: rows(legalDoc, "doc"),

  areaId: nullableText(60),
  address: nullableText(200),
  lat: z.preprocess(blankToNull, z.coerce.number().min(-90).max(90).nullable()),
  lng: z.preprocess(blankToNull, z.coerce.number().min(-180).max(180).nullable()),
  showExactLocation: bool.default(false),
  nearby: rows(nearby, "place"),

  extraCosts: rows(extraCost, "item"),

  rentalNightlyIdr: nullableInt({ min: 1 }),
  rentalOccupancyPct: nullableInt({ max: 100 }),
  rentalSourceNote: nullableText(300),

  availableFrom: isoDate,
  minimumStay: nullableText(60),
  included: stringList,

  seoTitle: nullableText(70),
  seoDescription: nullableText(170),
});

export type PropertyInput = z.output<typeof propertyInputSchema>;

type Result<T> = { success: true; data: T } | { success: false; fieldErrors: Record<string, string> };

function collect(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}

export function parsePropertyInput(input: unknown): Result<PropertyInput> {
  const r = propertyInputSchema.safeParse(input);
  return r.success ? { success: true, data: r.data } : { success: false, fieldErrors: collect(r.error) };
}

/** Merges validated input onto an existing record (or blank defaults) to get a full Property. */
export function toProperty(input: PropertyInput, existing?: Property): Property {
  const now = new Date().toISOString();
  return {
    ...(existing ?? { id: input.id ?? "", images: [], createdAt: now, publishedAt: null }),
    ...input,
    id: existing?.id ?? input.id ?? "",
    images: existing?.images ?? [],
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    publishedAt:
      input.status === "published" || input.status === "sold" ? (existing?.publishedAt ?? now) : (existing?.publishedAt ?? null),
  } as Property;
}

export const faqInputSchema = z.object({
  id: z.string().optional(),
  propertyId: z.preprocess(blankToNull, z.string().nullable()),
  category: z.enum(["ownership_legal", "costs_tax", "process", "rental", "after_purchase"]),
  question: z.string().trim().min(5, "Write the question").max(300),
  answer: z.string().trim().min(5, "Write the answer").max(3000),
  showOnHome: bool.default(false),
  sortOrder: z.preprocess(blankToNull, z.coerce.number().int().nullable()).transform((v) => v ?? 0),
  isPublished: bool.default(true),
});

export type FaqInput = z.output<typeof faqInputSchema>;

export function parseFaqInput(input: unknown): Result<FaqInput> {
  const r = faqInputSchema.safeParse(input);
  return r.success ? { success: true, data: r.data } : { success: false, fieldErrors: collect(r.error) };
}

const rate = z.coerce.number().positive("Must be greater than 0");

const settingsFormSchema = z.object({
  companyName: z.string().trim().min(1).max(120),
  tagline: z.string().trim().max(200),
  nib: z.string().trim().max(60),
  foundedYear: z.coerce.number().int().min(1950).max(2100),
  whatsapp: z.string().transform((v, ctx) => {
    const n = normalizePhone(v);
    if (!n) ctx.addIssue({ code: "custom", message: "Enter a full number with country code" });
    return n ?? "";
  }),
  email: z.email("Enter a valid email"),
  address: z.string().trim().max(300),
  serviceHours: z.string().trim().max(120),
  responsePromise: z.string().trim().max(120),
  fxEUR: rate,
  fxUSD: rate,
  fxAUD: rate,
  fxUpdatedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
  heroHeadline: z.string().trim().max(120),
  heroEmphasis: z.string().trim().max(60),
  heroSubheadline: z.string().trim().max(400),
  heroImageUrl: z.preprocess(blankToNull, z.union([z.url(), z.string().regex(/^\/[\w\-./]+$/, "Use a full URL or a site path like /images/photo.jpg")]).nullable()),
  instagram: z.preprocess(blankToNull, z.url().nullable()).optional(),
  facebook: z.preprocess(blankToNull, z.url().nullable()).optional(),
});

export type SettingsInput = Omit<SiteSettings, "hero"> & { hero: Omit<SiteSettings["hero"], "imageUrl"> & { imageUrl: string | null } };

export function parseSettingsInput(input: unknown): Result<SettingsInput> {
  const r = settingsFormSchema.safeParse(input);
  if (!r.success) return { success: false, fieldErrors: collect(r.error) };
  const d = r.data;
  const fxRates: FxRates = { EUR: d.fxEUR, USD: d.fxUSD, AUD: d.fxAUD, updatedAt: d.fxUpdatedAt };
  return {
    success: true,
    data: {
      companyName: d.companyName,
      tagline: d.tagline,
      nib: d.nib,
      foundedYear: d.foundedYear,
      whatsapp: d.whatsapp,
      email: d.email,
      address: d.address,
      serviceHours: d.serviceHours,
      responsePromise: d.responsePromise,
      fxRates,
      socials: { instagram: d.instagram ?? undefined, facebook: d.facebook ?? undefined },
      hero: { headline: d.heroHeadline, emphasis: d.heroEmphasis, subheadline: d.heroSubheadline, imageUrl: d.heroImageUrl },
    },
  };
}
