// Public read layer. Every function is cached ('use cache') and tagged so admin mutations can
// refresh it with updateTag(). Without Supabase it serves the seed content in lib/seed.ts.
import { cacheLife, cacheTag } from "next/cache";
import { isSupabaseConfigured } from "./supabase/env";
import { publicClient } from "./supabase/public";
import { mapArea, mapFaq, mapPost, mapProperty, mapSettings } from "./supabase/mappers";
import { seedAreas, seedFaqs, seedPosts, seedProperties, seedSettings, seedTestimonials } from "./seed";
import type { Area, Faq, Post, Property, SiteSettings, Testimonial } from "./types";

export const TAGS = {
  properties: "properties",
  property: (slug: string) => `property:${slug}`,
  areas: "areas",
  faqs: "faqs",
  settings: "settings",
  posts: "posts",
} as const;

const PROPERTY_SELECT = "*, areas(slug), property_images(*)";

function fail(what: string, error: { message: string }): never {
  throw new Error(`Could not load ${what} from Supabase: ${error.message}`);
}

export async function getSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.settings);
  if (!isSupabaseConfigured) return seedSettings;
  const { data, error } = await publicClient().from("site_settings").select("*").eq("id", 1).maybeSingle();
  if (error) fail("site settings", error);
  return mapSettings(data, seedSettings);
}

/** Published and sold listings with images, newest first. */
export async function getPublicProperties(): Promise<Property[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.properties);
  if (!isSupabaseConfigured) return seedProperties.filter((p) => p.status === "published" || p.status === "sold");
  const { data, error } = await publicClient()
    .from("properties")
    .select(PROPERTY_SELECT)
    .in("status", ["published", "sold"])
    .order("published_at", { ascending: false });
  if (error) fail("properties", error);
  return (data ?? []).map(mapProperty);
}

export async function getPropertyBySlug(slug: string): Promise<Property | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.properties, TAGS.property(slug));
  if (!isSupabaseConfigured) {
    return seedProperties.find((p) => p.slug === slug && (p.status === "published" || p.status === "sold")) ?? null;
  }
  const { data, error } = await publicClient()
    .from("properties")
    .select(PROPERTY_SELECT)
    .eq("slug", slug)
    .in("status", ["published", "sold"])
    .maybeSingle();
  if (error) fail(`property ${slug}`, error);
  return data ? mapProperty(data) : null;
}

export async function getFeaturedProperties(limit = 6): Promise<Property[]> {
  const all = await getPublicProperties();
  return all
    .filter((p) => p.isFeatured && p.status === "published")
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .slice(0, limit);
}

export async function getSimilarProperties(property: Property, limit = 3): Promise<Property[]> {
  const all = await getPublicProperties();
  return all
    .filter((p) => p.id !== property.id && p.status === "published")
    .map((p) => ({
      p,
      score: (p.areaId === property.areaId ? 2 : 0) + (p.propertyType === property.propertyType ? 1 : 0) + (p.listingType === property.listingType ? 1 : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ p }) => p);
}

export async function getAreas(): Promise<Area[]> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.areas);
  if (!isSupabaseConfigured) return seedAreas;
  const { data, error } = await publicClient().from("areas").select("*").order("sort_order");
  if (error) fail("areas", error);
  return (data ?? []).map(mapArea);
}

/** All published FAQs (global and per-property). */
export async function getFaqs(): Promise<Faq[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.faqs);
  if (!isSupabaseConfigured) return seedFaqs.filter((f) => f.isPublished);
  const { data, error } = await publicClient().from("faqs").select("*").eq("is_published", true).order("sort_order");
  if (error) fail("FAQs", error);
  return (data ?? []).map(mapFaq);
}

export async function getGlobalFaqs(): Promise<Faq[]> {
  return (await getFaqs()).filter((f) => f.propertyId === null);
}

export async function getPropertyFaqs(propertyId: string): Promise<Faq[]> {
  return (await getFaqs()).filter((f) => f.propertyId === propertyId);
}

/** Placeholder testimonials until a testimonials table exists (PRD P1-4). */
export async function getTestimonials(): Promise<Testimonial[]> {
  return seedTestimonials;
}

export async function getPosts(): Promise<Post[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.posts);
  if (!isSupabaseConfigured) return seedPosts;
  const { data, error } = await publicClient()
    .from("posts")
    .select("*")
    .eq("status", "published")
    .order("published_at", { ascending: false });
  if (error) fail("posts", error);
  return (data ?? []).map(mapPost);
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  return (await getPosts()).find((p) => p.slug === slug) ?? null;
}
