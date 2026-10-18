import "server-only";
import { INTENT_LABEL } from "./labels";
import type { InquiryInput } from "./inquiry-schema";
import { absoluteUrl } from "./site";

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/**
 * Emails the team about a new inquiry via Resend's REST API. Silently skipped when not
 * configured; a failed email never fails the visitor's submission (the row is already saved).
 */
export async function notifyNewInquiry(inquiry: InquiryInput, propertyTitle: string | null): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.INQUIRY_NOTIFY_TO;
  const from = process.env.INQUIRY_NOTIFY_FROM;
  if (!key || !to || !from) return;

  const rows: [string, string | null][] = [
    ["Intent", INTENT_LABEL[inquiry.intent]],
    ["Property", propertyTitle],
    ["Name", inquiry.name],
    ["Email", inquiry.email],
    ["Phone / WhatsApp", inquiry.phone],
    ["Country", inquiry.country],
    ["Budget", inquiry.budgetRange],
    ["Timeline", inquiry.purchaseTimeline],
    ["Preferred date", inquiry.preferredDate ? `${inquiry.preferredDate} (${inquiry.viewingMode ?? "—"})` : null],
    ["Visitor time zone", inquiry.visitorTimezone],
  ];

  const html = `
    <h2 style="font-family:Georgia,serif">New inquiry — ${escape(INTENT_LABEL[inquiry.intent])}</h2>
    <table cellpadding="6" style="font-family:sans-serif;font-size:14px">
      ${rows
        .filter(([, v]) => v)
        .map(([k, v]) => `<tr><td style="color:#6e6052">${k}</td><td>${escape(v!)}</td></tr>`)
        .join("")}
    </table>
    <p style="font-family:sans-serif;font-size:14px;white-space:pre-wrap">${escape(inquiry.message)}</p>
    <p style="font-family:sans-serif;font-size:13px"><a href="${absoluteUrl("/admin/inquiries")}">Open the inbox</a></p>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: to.split(",").map((s) => s.trim()),
        reply_to: inquiry.email,
        subject: `New inquiry: ${INTENT_LABEL[inquiry.intent]}${propertyTitle ? ` — ${propertyTitle}` : ""}`,
        html,
      }),
    });
    if (!res.ok) console.error("Inquiry email failed", res.status, await res.text());
  } catch (err) {
    console.error("Inquiry email failed", err);
  }
}
