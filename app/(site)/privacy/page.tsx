import type { Metadata } from "next";
import { LegalPage } from "@/components/content/legal-page";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "Privacy Policy",
  alternates: { canonical: "/privacy" },
};

export default async function PrivacyPage() {
  const s = await getSettings();
  // Draft wording, to be reviewed by the client's legal adviser before launch (PRD OQ8).
  const text = `This policy explains what we do with the details you share with ${s.companyName} through this website.

## Messages through WhatsApp

The inquiry forms on this website do not send or store anything on our servers. When you press send, the form composes a message from what you typed (your name, and if you add them, your country, the villa type, a preferred visit date and your message) and opens WhatsApp with that message ready for you to send to our sales team.

Nothing is shared until you send the message yourself in WhatsApp. Once you do, it is handled by WhatsApp under its own privacy policy, and our sales team uses it only to answer your inquiry and arrange a site visit.

## Your choices

You can ask us at any time to delete our WhatsApp conversation with you by messaging us on WhatsApp at +${s.whatsapp}.

## Contact

${s.companyName}, ${s.address} WhatsApp: +${s.whatsapp}.`;

  return <LegalPage title="Privacy policy" updated="17 November 2026" text={text} />;
}
