import "server-only";
import { isDemoMode, isSupabaseConfigured } from "./supabase/env";
import { getAdminUser, sessionClient, type AdminUser } from "./supabase/server";
import { mapFaq, mapInquiry, mapProperty } from "./supabase/mappers";
import { seedFaqs, seedProperties } from "./seed";
import { demoInquiries } from "./demo-store";
import type { Faq, Inquiry, Property } from "./types";

// Admin reads are request-time (session cookies, RLS as the signed-in admin) and never cached.

export type AdminContext = { user: AdminUser | null; demo: boolean; configured: boolean };

export async function getAdminContext(): Promise<AdminContext> {
  if (isDemoMode) return { user: { id: "demo", email: "demo@localhost" }, demo: true, configured: false };
  if (!isSupabaseConfigured) return { user: null, demo: false, configured: false };
  return { user: await getAdminUser(), demo: false, configured: true };
}

export async function getAdminProperties(): Promise<Property[]> {
  if (!isSupabaseConfigured) return [...seedProperties].sort((a, b) => a.sortOrder - b.sortOrder);
  const supabase = await sessionClient();
  const { data, error } = await supabase
    .from("properties")
    .select("*, areas(slug), property_images(*)")
    .order("sort_order")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Could not load properties: ${error.message}`);
  return (data ?? []).map(mapProperty);
}

export async function getAdminProperty(id: string): Promise<Property | null> {
  return (await getAdminProperties()).find((p) => p.id === id) ?? null;
}

export async function getAdminInquiries(): Promise<Inquiry[]> {
  if (!isSupabaseConfigured) return demoInquiries.list();
  const supabase = await sessionClient();
  const { data, error } = await supabase.from("inquiries").select("*").order("created_at", { ascending: false }).limit(500);
  if (error) throw new Error(`Could not load inquiries: ${error.message}`);
  return (data ?? []).map(mapInquiry);
}

export async function getAdminFaqs(): Promise<Faq[]> {
  if (!isSupabaseConfigured) return seedFaqs;
  const supabase = await sessionClient();
  const { data, error } = await supabase.from("faqs").select("*").order("sort_order");
  if (error) throw new Error(`Could not load FAQs: ${error.message}`);
  return (data ?? []).map(mapFaq);
}
