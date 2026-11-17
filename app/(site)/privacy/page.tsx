import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/content/legal-page";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description: "How Lovina Sky handles the details you share through this website and WhatsApp.",
  path: "/privacy",
});

/** Only describe the measurement tools that are actually switched on. */
function analyticsSection(): string {
  const tools = [
    process.env.NEXT_PUBLIC_GA_ID && "Google Analytics",
    process.env.NEXT_PUBLIC_META_PIXEL_ID && "the Meta Pixel",
  ].filter(Boolean);
  if (tools.length === 0) return "";
  return `## Analytics and advertising

We use ${tools.join(" and ")} to understand how visitors find and use this website and to measure our advertising, for example how many people open WhatsApp from a villa page. These tools set cookies and receive information such as the pages you view, your browser and approximate location. They do not receive the content of your WhatsApp messages. You can block these cookies in your browser settings.

`;
}

export default async function PrivacyPage() {
  const s = await getSettings();
  // Draft wording, to be reviewed by the client's legal adviser before launch (PRD OQ8).
  const text = `This policy explains what we do with the details you share with ${s.companyName} through this website.

## Messages through WhatsApp

The inquiry forms on this website do not send or store anything on our servers. When you press send, the form composes a message from what you typed (your name, and if you add them, your country, the villa type, a preferred visit date and your message) and opens WhatsApp with that message ready for you to send to our sales team.

Nothing is shared until you send the message yourself in WhatsApp. Once you do, it is handled by WhatsApp under its own privacy policy, and our sales team uses it only to answer your inquiry and arrange a site visit. If you arrived through one of our campaign links, the campaign name is added to the message so our team knows where you found us; you can remove it before sending.

${analyticsSection()}## Your choices

You can ask us at any time to delete our WhatsApp conversation with you by messaging us on WhatsApp at +${s.whatsapp}.

## Contact

${s.companyName}, ${s.address} WhatsApp: +${s.whatsapp}.`;

  return <LegalPage title="Privacy policy" updated="17 November 2026" text={text} />;
}
