import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { CurrencyProvider } from "@/components/site/currency";
import { JsonLd } from "@/components/site/json-ld";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { getSettings } from "@/lib/data";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-geist",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Lovina Sky Villas & Residence | Lovina, North Bali",
    template: "%s | Lovina Sky",
  },
  description:
    "Lovina Sky Villas & Residence: a planned 2.51-hectare estate of tropical villas in Lovina, North Bali. Your home. Your holiday. Your investment.",
  openGraph: { type: "website", siteName: "Lovina Sky Villas & Residence", locale: "en_GB" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#f3efe8",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const settings = await getSettings();

  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable} h-full`}>
      <body className="flex min-h-full flex-col">
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "RealEstateAgent",
            name: settings.companyName,
            url: SITE_URL,
            ...(settings.email ? { email: settings.email } : {}),
            telephone: `+${settings.whatsapp}`,
            address: { "@type": "PostalAddress", streetAddress: settings.address, addressLocality: "Lovina", addressRegion: "Bali", addressCountry: "ID" },
            areaServed: ["Lovina"],
            parentOrganization: { "@type": "Organization", name: "PT Krisna Agung", foundingDate: String(settings.foundedYear) },
          }}
        />
        <SmoothScroll />
        <CurrencyProvider rates={settings.fxRates}>
          <TooltipProvider delayDuration={150}>{children}</TooltipProvider>
        </CurrencyProvider>
        <Toaster theme="light" position="top-center" />
      </body>
    </html>
  );
}
