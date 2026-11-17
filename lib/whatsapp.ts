/** Normalises a phone number to wa.me digits; local Indonesian "0..." numbers become "62...". */
export function normalizePhone(raw: string): string | null {
  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = `62${digits.slice(1)}`;
  return digits.length >= 8 ? digits : null;
}

export function whatsappLink(number: string, message?: string): string {
  const base = `https://wa.me/${number}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/** "6281226621965" -> "+62 812-2662-1965" for display only. */
export function formatPhone(digits: string): string {
  if (!digits.startsWith("62") || digits.length < 10) return `+${digits}`;
  const rest = digits.slice(2);
  return `+62 ${rest.slice(0, 3)}-${rest.slice(3, 7)}-${rest.slice(7)}`;
}

export type WhatsAppInquiry = {
  intent: "viewing" | "legal_docs" | "negotiate" | "general";
  name: string;
  country?: string;
  villa?: string;
  /** YYYY-MM-DD */
  preferredDate?: string;
  message?: string;
  pageUrl?: string;
  /** Replaces the generic opening line, e.g. a quick request the visitor picked. */
  request?: string;
  /** Marketing campaign the visitor arrived from (UTM), so sales can see which ads work. */
  ref?: string;
};

const INTENT_LINE: Record<WhatsAppInquiry["intent"], string> = {
  viewing: "I'd like to arrange a private site visit.",
  legal_docs: "I'd like to receive the floor plans, specifications and documents.",
  negotiate: "I'd like to receive the price list and payment schedule.",
  general: "I have a question about Lovina Sky.",
};

function formatVisitDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00+08:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Makassar" }).format(d);
}

/** The pre-filled WhatsApp text sent from the inquiry form. Empty fields are left out. */
export function buildInquiryMessage(q: WhatsAppInquiry): string {
  const details = [
    ["Name", q.name],
    ["Country", q.country],
    ["Villa type", q.villa],
    ["Preferred visit date", q.intent === "viewing" && q.preferredDate ? formatVisitDate(q.preferredDate) : undefined],
    ["Page", q.pageUrl],
    ["Ref", q.ref],
  ]
    .filter(([, v]) => v && v.trim())
    .map(([k, v]) => `${k}: ${v!.trim()}`);

  const parts = ["Hi Lovina Sky,", q.request?.trim() || INTENT_LINE[q.intent], details.join("\n")];
  if (q.message?.trim()) parts.push(`Message:\n${q.message.trim()}`);
  return parts.filter(Boolean).join("\n\n");
}
