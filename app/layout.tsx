import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { CurrencyProvider } from "@/components/site/currency";
import { JsonLd } from "@/components/site/json-ld";
import { getSettings } from "@/lib/data";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Villa Krisna Agung — Villas & Land for Sale and Rent in North Bali",
    template: "%s · Villa Krisna Agung",
  },
  description:
    "Villas and land in Lovina, Seririt, Singaraja and Munduk. Every listing shows ownership, legal documents, drive times and total costs up front.",
  openGraph: { type: "website", siteName: "Villa Krisna Agung", locale: "en_GB" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#f7f2ea",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const settings = await getSettings();

  return (
    <html lang="en" className={`${cormorant.variable} ${jakarta.variable} h-full`}>
      <body className="flex min-h-full flex-col">
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "RealEstateAgent",
            name: settings.companyName,
            url: SITE_URL,
            email: settings.email,
            telephone: `+${settings.whatsapp}`,
            address: { "@type": "PostalAddress", streetAddress: settings.address, addressRegion: "Bali", addressCountry: "ID" },
            areaServed: ["Lovina", "Seririt", "Singaraja", "Munduk"],
            foundingDate: String(settings.foundedYear),
          }}
        />
        <CurrencyProvider rates={settings.fxRates}>
          <TooltipProvider delayDuration={150}>{children}</TooltipProvider>
        </CurrencyProvider>
        <Toaster theme="light" position="top-center" />
      </body>
    </html>
  );
}
