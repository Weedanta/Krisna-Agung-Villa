"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { TAGS } from "@/lib/data";
import { parseFaqInput, parsePropertyInput, parseSettingsInput, toProperty } from "@/lib/admin-schema";
import { getAdminContext, getAdminProperties } from "@/lib/admin-data";
import { sessionClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, PROPERTY_IMAGES_BUCKET } from "@/lib/supabase/env";
import { propertyToRow } from "@/lib/supabase/mappers";
import { demoInquiries } from "@/lib/demo-store";
import type { InquiryStatus } from "@/lib/types";

export type ActionResult = { ok: true; id?: string; message?: string } | { ok: false; message: string; fieldErrors?: Record<string, string> };

const DEMO_MESSAGE = "Demo mode. Connect Supabase (see .env.example) to save changes.";

/** Every admin mutation goes through this: the proxy guard is optimistic, this is the real check. */
async function requireAdmin() {
  const ctx = await getAdminContext();
  if (!ctx.user) throw new Error("Not authorised");
  return ctx;
}

// ------------------------------------------------------------------ auth

export async function signIn(_prev: { error?: string }, formData: FormData): Promise<{ error?: string }> {
  if (!isSupabaseConfigured) return { error: "Supabase is not configured yet. Add the keys from .env.example." };
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password." };

  const supabase = await sessionClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "Email or password is incorrect." };

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) {
    await supabase.auth.signOut();
    return { error: "This account doesn't have access to the admin panel." };
  }

  const next = String(formData.get("next") ?? "");
  redirect(next.startsWith("/admin") && !next.startsWith("/admin/login") ? next : "/admin");
}

export async function signOut() {
  if (isSupabaseConfigured) {
    const supabase = await sessionClient();
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}

// ------------------------------------------------------------------ properties

export async function saveProperty(input: unknown): Promise<ActionResult> {
  const ctx = await requireAdmin();
  const parsed = parsePropertyInput(input);
  if (!parsed.success) return { ok: false, message: "Please fix the highlighted fields.", fieldErrors: parsed.fieldErrors };
  if (ctx.demo) return { ok: false, message: DEMO_MESSAGE };

  const data = parsed.data;
  const all = await getAdminProperties();
  const existing = data.id ? all.find((p) => p.id === data.id) : undefined;
  if (data.id && !existing) return { ok: false, message: "This property no longer exists." };
  if (all.some((p) => p.slug === data.slug && p.id !== data.id)) {
    return { ok: false, message: "Another property already uses this URL.", fieldErrors: { slug: "Already in use. Change it slightly." } };
  }

  const supabase = await sessionClient();
  let areaUuid: string | null = null;
  if (data.areaId) {
    const { data: area } = await supabase.from("areas").select("id").eq("slug", data.areaId).maybeSingle();
    areaUuid = area?.id ?? null;
  }

  const row = propertyToRow(toProperty(data, existing), areaUuid);
  const query = existing
    ? supabase.from("properties").update(row).eq("id", existing.id).select("id").single()
    : supabase.from("properties").insert(row).select("id").single();
  const { data: saved, error } = await query;
  if (error) return { ok: false, message: `Could not save: ${error.message}` };

  updateTag(TAGS.properties);
  updateTag(TAGS.property(data.slug));
  if (existing && existing.slug !== data.slug) updateTag(TAGS.property(existing.slug));
  return { ok: true, id: saved.id, message: "Saved" };
}

type ImageRegistration = { path: string; alt: string; width: number; height: number };

export async function registerImages(propertyId: string, images: ImageRegistration[]): Promise<ActionResult> {
  const ctx = await requireAdmin();
  if (ctx.demo) return { ok: false, message: DEMO_MESSAGE };
  // Paths come from the browser upload; only accept files inside this property's own folder.
  const pathPattern = new RegExp(`^${propertyId.replace(/[^a-zA-Z0-9-]/g, "")}/[a-zA-Z0-9._-]+\\.(jpe?g|png|webp)$`);
  if (images.length === 0 || images.length > 30 || images.some((img) => !pathPattern.test(img.path) || typeof img.alt !== "string")) {
    return { ok: false, message: "Invalid photo upload." };
  }
  const supabase = await sessionClient();
  const { count } = await supabase.from("property_images").select("id", { count: "exact", head: true }).eq("property_id", propertyId);
  const start = count ?? 0;
  const { error } = await supabase.from("property_images").insert(
    images.map((img, i) => ({
      property_id: propertyId,
      storage_path: img.path,
      alt: img.alt,
      width: img.width,
      height: img.height,
      sort_order: start + i,
      is_cover: start === 0 && i === 0,
      taken_at: new Date().toISOString().slice(0, 10),
    })),
  );
  if (error) return { ok: false, message: `Could not save photos: ${error.message}` };
  await touchProperty(propertyId);
  return { ok: true };
}

export async function updateImages(
  propertyId: string,
  images: { id: string; alt: string; sortOrder: number; isCover: boolean }[],
): Promise<ActionResult> {
  const ctx = await requireAdmin();
  if (ctx.demo) return { ok: false, message: DEMO_MESSAGE };
  const supabase = await sessionClient();
  for (const img of images) {
    const { error } = await supabase
      .from("property_images")
      .update({ alt: img.alt, sort_order: img.sortOrder, is_cover: img.isCover })
      .eq("id", img.id)
      .eq("property_id", propertyId);
    if (error) return { ok: false, message: `Could not update photos: ${error.message}` };
  }
  await touchProperty(propertyId);
  return { ok: true, message: "Photo order saved" };
}

export async function deleteImage(propertyId: string, imageId: string): Promise<ActionResult> {
  const ctx = await requireAdmin();
  if (ctx.demo) return { ok: false, message: DEMO_MESSAGE };
  const supabase = await sessionClient();
  const { data: img, error } = await supabase
    .from("property_images")
    .delete()
    .eq("id", imageId)
    .eq("property_id", propertyId)
    .select("storage_path")
    .single();
  if (error) return { ok: false, message: `Could not remove photo: ${error.message}` };
  if (img?.storage_path && !/^https?:\/\//.test(img.storage_path) && !img.storage_path.startsWith("/")) {
    await supabase.storage.from(PROPERTY_IMAGES_BUCKET).remove([img.storage_path]);
  }
  await touchProperty(propertyId);
  return { ok: true };
}

async function touchProperty(propertyId: string) {
  const supabase = await sessionClient();
  const { data } = await supabase.from("properties").update({ updated_at: new Date().toISOString() }).eq("id", propertyId).select("slug").single();
  updateTag(TAGS.properties);
  if (data?.slug) updateTag(TAGS.property(data.slug));
}

// ------------------------------------------------------------------ inquiries

const STATUSES: InquiryStatus[] = ["new", "contacted", "viewing_scheduled", "negotiating", "closed", "lost", "spam"];

export async function updateInquiryStatus(id: string, status: InquiryStatus): Promise<ActionResult> {
  const ctx = await requireAdmin();
  if (!STATUSES.includes(status)) return { ok: false, message: "Unknown status" };
  // Inquiry status is the one thing demo mode can change: it lives in memory, not in code.
  if (ctx.demo) return demoInquiries.setStatus(id, status) ? { ok: true } : { ok: false, message: "Inquiry not found" };
  const supabase = await sessionClient();
  const { error } = await supabase.from("inquiries").update({ status }).eq("id", id);
  if (error) return { ok: false, message: `Could not update: ${error.message}` };
  return { ok: true };
}

// ------------------------------------------------------------------ FAQs

export async function saveFaq(input: unknown): Promise<ActionResult> {
  const ctx = await requireAdmin();
  const parsed = parseFaqInput(input);
  if (!parsed.success) return { ok: false, message: "Please fix the highlighted fields.", fieldErrors: parsed.fieldErrors };
  if (ctx.demo) return { ok: false, message: DEMO_MESSAGE };
  const f = parsed.data;
  const row = {
    property_id: f.propertyId,
    category: f.category,
    question: f.question,
    answer: f.answer,
    show_on_home: f.showOnHome,
    sort_order: f.sortOrder,
    is_published: f.isPublished,
  };
  const supabase = await sessionClient();
  const { error } = f.id ? await supabase.from("faqs").update(row).eq("id", f.id) : await supabase.from("faqs").insert(row);
  if (error) return { ok: false, message: `Could not save: ${error.message}` };
  updateTag(TAGS.faqs);
  return { ok: true, message: "FAQ saved" };
}

export async function deleteFaq(id: string): Promise<ActionResult> {
  const ctx = await requireAdmin();
  if (ctx.demo) return { ok: false, message: DEMO_MESSAGE };
  const supabase = await sessionClient();
  const { error } = await supabase.from("faqs").delete().eq("id", id);
  if (error) return { ok: false, message: `Could not delete: ${error.message}` };
  updateTag(TAGS.faqs);
  return { ok: true, message: "FAQ deleted" };
}

// ------------------------------------------------------------------ settings

export async function saveSettings(input: unknown): Promise<ActionResult> {
  const ctx = await requireAdmin();
  const parsed = parseSettingsInput(input);
  if (!parsed.success) return { ok: false, message: "Please fix the highlighted fields.", fieldErrors: parsed.fieldErrors };
  if (ctx.demo) return { ok: false, message: DEMO_MESSAGE };
  const s = parsed.data;
  const supabase = await sessionClient();
  const { error } = await supabase.from("site_settings").upsert({
    id: 1,
    company_name: s.companyName,
    tagline: s.tagline,
    nib: s.nib,
    founded_year: s.foundedYear,
    whatsapp: s.whatsapp,
    email: s.email,
    address: s.address,
    service_hours: s.serviceHours,
    response_promise: s.responsePromise,
    fx_rates: s.fxRates,
    socials: s.socials,
    hero: { headline: s.hero.headline, emphasis: s.hero.emphasis, subheadline: s.hero.subheadline, ...(s.hero.imageUrl ? { imageUrl: s.hero.imageUrl } : {}) },
  });
  if (error) return { ok: false, message: `Could not save: ${error.message}` };
  updateTag(TAGS.settings);
  return { ok: true, message: "Settings saved" };
}
