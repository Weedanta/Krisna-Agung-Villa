// Marketing measurement. Everything here is a no-op until GA4 or the Meta Pixel is configured
// (NEXT_PUBLIC_GA_ID, NEXT_PUBLIC_META_PIXEL_ID), so the site works the same without them.

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

export const GA_ID_PATTERN = /^G-[A-Z0-9]{4,20}$/;
export const PIXEL_ID_PATTERN = /^\d{6,20}$/;

type EventParams = Record<string, string | number | undefined>;

/** `whatsapp_click`: any WhatsApp link. `generate_lead`: the inquiry form handed off to WhatsApp. */
export function track(event: "whatsapp_click" | "generate_lead", params: EventParams = {}) {
  if (typeof window === "undefined") return;
  window.gtag?.("event", event, params);
  window.fbq?.("track", event === "generate_lead" ? "Lead" : "Contact", params);
}

const CAMPAIGN_KEY = "lsky-campaign";
const UTM_FIELDS = ["utm_source", "utm_medium", "utm_campaign"] as const;

/** "google / cpc / villa-launch" from a landing URL's UTM tags, or null without a source. */
export function formatCampaign(search: string): string | null {
  const params = new URLSearchParams(search);
  if (!params.get("utm_source")) return null;
  return UTM_FIELDS.map((f) => params.get(f)?.trim().slice(0, 60))
    .filter(Boolean)
    .join(" / ");
}

/** Keeps the campaign a visitor arrived from for the rest of the visit (first touch wins). */
export function rememberCampaign(search: string) {
  const campaign = formatCampaign(search);
  if (!campaign) return;
  try {
    if (!window.sessionStorage.getItem(CAMPAIGN_KEY)) window.sessionStorage.setItem(CAMPAIGN_KEY, campaign);
  } catch {
    // Storage blocked: the campaign simply isn't added to the message.
  }
}

export function currentCampaign(): string | undefined {
  try {
    return window.sessionStorage.getItem(CAMPAIGN_KEY) ?? undefined;
  } catch {
    return undefined;
  }
}
