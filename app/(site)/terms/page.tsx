import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/content/legal-page";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = pageMetadata({
  title: "Terms of Use",
  description: "Terms for using the Lovina Sky Villas & Residence website.",
  path: "/terms",
});

export default async function TermsPage() {
  const s = await getSettings();
  // Draft wording, to be reviewed by the client's legal adviser before launch (PRD OQ8).
  const text = `By using this website you agree to these terms.

## Information on listings

We take care to describe each property accurately, including ownership, documents, distances and cost estimates. This information is provided in good faith for orientation and may change. It is not legal, tax or financial advice. Prices are set in Indonesian rupiah; amounts in other currencies are estimates.

## Your own checks

Before paying any deposit you should have an independent notary (PPAT) and, where appropriate, a lawyer verify the title, permits and zoning of the property. ${s.companyName} is not a party to the sale or lease agreement between buyer and seller.

## Rental estimates

Any holiday-rental figures are estimates based on the sources stated on the listing. They are not a forecast or guarantee of income.

## Availability

Listings may be sold, rented or withdrawn at any time. We update the site as quickly as we can.

## Contact

Questions about these terms: WhatsApp +${s.whatsapp}.`;

  return <LegalPage title="Terms of use" updated="12 October 2026" text={text} />;
}
