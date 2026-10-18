import { z } from "zod";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : null));

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export const INTENTS = ["viewing", "legal_docs", "negotiate", "general"] as const;
export const TIMELINES = ["<3m", "3-6m", ">6m"] as const;

export const inquirySchema = z.object({
  intent: z.enum(INTENTS, { message: "Choose what you'd like to do" }),
  name: z.string().trim().min(1, "Please enter your name").max(120),
  email: z.email("Please enter a valid email address").max(200),
  phone: optionalText(40),
  country: optionalText(80),
  message: z.string().trim().min(1, "Please write a short message").max(3000, "Please keep it under 3,000 characters"),
  budgetRange: optionalText(80),
  purchaseTimeline: z
    .enum(TIMELINES)
    .optional()
    .or(z.literal("").transform(() => undefined))
    .transform((v) => v ?? null),
  preferredDate: z
    .string()
    .regex(ISO_DATE)
    .optional()
    .or(z.literal("").transform(() => undefined))
    .transform((v) => v ?? null),
  viewingMode: z
    .enum(["onsite", "video"])
    .optional()
    .or(z.literal("").transform(() => undefined))
    .transform((v) => v ?? null),
  visitorTimezone: optionalText(64),
  propertyId: optionalText(64),
  source: optionalText(40),
  consent: z.literal(true, { message: "Please agree to the privacy policy" }),
});

export type InquiryInput = z.output<typeof inquirySchema>;

export type InquiryParseResult =
  | { success: true; data: InquiryInput }
  | { success: false; fieldErrors: Record<string, string>; spam?: boolean };

export const HONEYPOT_FIELD = "company_website";

/**
 * Validates raw form values. `today` (YYYY-MM-DD, visitor-agnostic) is passed in so the
 * check is deterministic and shared by client and server.
 */
export function validateInquiry(raw: Record<string, unknown>, today: string): InquiryParseResult {
  if (typeof raw[HONEYPOT_FIELD] === "string" && raw[HONEYPOT_FIELD] !== "") {
    return { success: false, fieldErrors: {}, spam: true };
  }

  const values = { ...raw, consent: raw.consent === "on" || raw.consent === "true" || raw.consent === true };
  const parsed = inquirySchema.safeParse(values);
  const fieldErrors: Record<string, string> = {};

  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
  }

  if (raw.intent === "viewing") {
    const date = typeof raw.preferredDate === "string" ? raw.preferredDate : "";
    if (!ISO_DATE.test(date)) fieldErrors.preferredDate ??= "Choose a preferred date";
    else if (date < today) fieldErrors.preferredDate ??= "Please choose today or a later date";
    if (raw.viewingMode !== "onsite" && raw.viewingMode !== "video") {
      fieldErrors.viewingMode ??= "Choose on-site or video call";
    }
  }

  if (!parsed.success || Object.keys(fieldErrors).length > 0) return { success: false, fieldErrors };
  return { success: true, data: parsed.data };
}

export function parseInquiryForm(formData: FormData, today: string): InquiryParseResult {
  const raw: Record<string, unknown> = {};
  for (const [key, value] of formData.entries()) if (typeof value === "string") raw[key] = value;
  return validateInquiry(raw, today);
}
