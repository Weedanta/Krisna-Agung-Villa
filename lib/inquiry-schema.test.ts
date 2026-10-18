import { describe, expect, it } from "vitest";
import { inquirySchema, parseInquiryForm } from "./inquiry-schema";

const valid = {
  intent: "general",
  name: "Anna Müller",
  email: "anna@example.com",
  message: "Is the price negotiable?",
  consent: "on",
};

function fd(values: Record<string, string>) {
  const f = new FormData();
  for (const [k, v] of Object.entries(values)) f.set(k, v);
  return f;
}

describe("parseInquiryForm", () => {
  it("accepts a minimal valid inquiry", () => {
    const r = parseInquiryForm(fd(valid), "2026-10-18");
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.consent).toBe(true);
      expect(r.data.phone).toBeNull();
      expect(r.data.preferredDate).toBeNull();
    }
  });

  it("requires name, a valid email, a message and consent", () => {
    const r = parseInquiryForm(fd({ intent: "general", name: "", email: "nope", message: "" }), "2026-10-18");
    expect(r.success).toBe(false);
    if (!r.success) {
      expect(Object.keys(r.fieldErrors).sort()).toEqual(["consent", "email", "message", "name"]);
    }
  });

  it("requires a non-past preferred date and a mode for viewing requests", () => {
    const past = parseInquiryForm(fd({ ...valid, intent: "viewing", preferredDate: "2026-10-01", viewingMode: "video" }), "2026-10-18");
    expect(past.success).toBe(false);
    if (!past.success) expect(past.fieldErrors.preferredDate).toBeDefined();

    const missingMode = parseInquiryForm(fd({ ...valid, intent: "viewing", preferredDate: "2026-10-20" }), "2026-10-18");
    expect(missingMode.success).toBe(false);
    if (!missingMode.success) expect(missingMode.fieldErrors.viewingMode).toBeDefined();

    const ok = parseInquiryForm(fd({ ...valid, intent: "viewing", preferredDate: "2026-10-18", viewingMode: "onsite" }), "2026-10-18");
    expect(ok.success).toBe(true);
  });

  it("flags the honeypot field as spam", () => {
    const r = parseInquiryForm(fd({ ...valid, company_website: "http://spam.test" }), "2026-10-18");
    expect(r.success).toBe(false);
    if (!r.success) expect(r.spam).toBe(true);
  });

  it("rejects an unknown intent and overly long messages", () => {
    expect(parseInquiryForm(fd({ ...valid, intent: "buy-now" }), "2026-10-18").success).toBe(false);
    expect(parseInquiryForm(fd({ ...valid, message: "x".repeat(3001) }), "2026-10-18").success).toBe(false);
  });

  it("exposes the schema for client-side reuse", () => {
    expect(inquirySchema.safeParse({}).success).toBe(false);
  });
});
