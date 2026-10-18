import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { Prose } from "@/components/site/prose";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "Privacy Policy",
  alternates: { canonical: "/privacy" },
};

export default async function PrivacyPage() {
  const s = await getSettings();
  // Draft wording — to be reviewed by the client's legal adviser before launch (PRD OQ8).
  const text = `This policy explains what we do with the details you share with ${s.companyName} through this website.

## What we collect

When you send an inquiry we receive your name, email address and message, and — if you choose to give them — your phone or WhatsApp number, country, budget, timeline and preferred viewing date. We also record your browser's time zone so we can suggest suitable times, and which property you asked about.

## Why we use it

Only to answer your inquiry, arrange viewings and follow up on the property or properties you asked about. We do not sell your details or use them for unrelated marketing.

## Where it is stored

Inquiries are stored in our database hosted by Supabase and a notification is emailed to our team. Access is limited to our staff.

## How long we keep it

We keep inquiries for up to 24 months after our last contact with you, then delete them, unless a purchase or rental requires us to keep records for longer under Indonesian law.

## Your choices

You can ask us at any time to see, correct or delete the details we hold about you by emailing ${s.email}. Your display-currency choice is stored only in your own browser.

## Contact

${s.companyName}, ${s.address}. Email: ${s.email}.`;

  return (
    <>
      <PageHero eyebrow="Legal" title="Privacy policy" intro="Last updated 12 October 2026." />
      <section className="section-y">
        <div className="container-page">
          <Prose text={text} />
        </div>
      </section>
    </>
  );
}
