export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** True when the public Supabase project is configured; otherwise the site serves seed content. */
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

/**
 * Demo mode: no Supabase and not a production build. The admin panel is then browsable with
 * seed data but every mutation is refused. In production without Supabase the admin is locked.
 */
export const isDemoMode = !isSupabaseConfigured && process.env.NODE_ENV !== "production";

export const PROPERTY_IMAGES_BUCKET = "property-images";

export function storagePublicUrl(path: string): string {
  if (/^https?:\/\//.test(path) || path.startsWith("/")) return path;
  return `${SUPABASE_URL}/storage/v1/object/public/${PROPERTY_IMAGES_BUCKET}/${path}`;
}
