"use server";

import { headers } from "next/headers";
import { parseInquiryForm } from "@/lib/inquiry-schema";
import { createRateLimiter } from "@/lib/rate-limit";
import { todayInBali } from "@/lib/site";
import { isDemoMode } from "@/lib/supabase/env";
import { serviceClient } from "@/lib/supabase/server";
import { demoInquiries } from "@/lib/demo-store";
import { getPublicProperties } from "@/lib/data";
import { notifyNewInquiry } from "@/lib/notify";

export type InquiryState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Record<string, string>;
};

// PRD P0-4: max 5 submissions per IP per hour.
const limiter = createRateLimiter({ limit: 5, windowMs: 60 * 60 * 1000 });

async function verifyTurnstile(token: string | null, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true; // Not configured: honeypot + rate limit only.
  if (!token) return false;
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret, response: token, remoteip: ip }),
  });
  const data = (await res.json()) as { success?: boolean };
  return Boolean(data.success);
}

export async function submitInquiry(_prev: InquiryState, formData: FormData): Promise<InquiryState> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";

  const parsed = parseInquiryForm(formData, todayInBali());
  if (!parsed.success) {
    // Pretend success to bots that fill the honeypot.
    if (parsed.spam) return { status: "success" };
    return { status: "error", message: "Please check the highlighted fields.", fieldErrors: parsed.fieldErrors };
  }

  if (!limiter.check(ip)) {
    return { status: "error", message: "You've sent several messages in a short time. Please try again in an hour or message us on WhatsApp." };
  }

  const token = formData.get("cf-turnstile-response");
  if (!(await verifyTurnstile(typeof token === "string" ? token : null, ip))) {
    return { status: "error", message: "We couldn't verify the anti-spam check. Please try again." };
  }

  const data = parsed.data;
  const properties = await getPublicProperties();
  const property = data.propertyId ? properties.find((p) => p.id === data.propertyId) ?? null : null;

  const row = {
    property_id: property?.id ?? null,
    intent: data.intent,
    name: data.name,
    email: data.email,
    phone: data.phone,
    country: data.country,
    message: data.message,
    budget_range: data.budgetRange,
    purchase_timeline: data.purchaseTimeline,
    preferred_date: data.preferredDate,
    viewing_mode: data.viewingMode,
    visitor_timezone: data.visitorTimezone,
    source: data.source,
    consent: data.consent,
  };

  const supabase = serviceClient();
  if (supabase) {
    const { error } = await supabase.from("inquiries").insert(row);
    if (error) {
      console.error("Inquiry insert failed", error);
      return { status: "error", message: "Something went wrong on our side. Your message wasn't sent — please try again or use WhatsApp." };
    }
  } else if (isDemoMode) {
    demoInquiries.add({
      id: crypto.randomUUID(),
      propertyId: row.property_id,
      intent: data.intent,
      name: data.name,
      email: data.email,
      phone: data.phone,
      country: data.country,
      message: data.message,
      budgetRange: data.budgetRange,
      purchaseTimeline: data.purchaseTimeline,
      preferredDate: data.preferredDate,
      viewingMode: data.viewingMode,
      visitorTimezone: data.visitorTimezone,
      source: data.source,
      status: "new",
      consent: true,
      createdAt: new Date().toISOString(),
    });
  } else {
    console.error("Inquiry received but SUPABASE_SERVICE_ROLE_KEY is not configured");
    return { status: "error", message: "Our form is temporarily unavailable. Please message us on WhatsApp." };
  }

  await notifyNewInquiry(data, property?.title ?? null);
  return { status: "success" };
}
