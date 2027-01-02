import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Marcellus } from "next/font/google";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { CurrencyProvider } from "@/components/site/currency";
import { JsonLd } from "@/components/site/json-ld";
import { siteGraph } from "@/lib/structured-data";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { getSettings } from "@/lib/data";
import { SITE_URL } from "@/lib/site";
import { DEFAULT_DESCRIPTION, DEVELOPER, KEYWORDS, SHORT_NAME, SITE_NAME } from "@/lib/seo";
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

/** Wordmark and large headings, close to the serif logo in the brochure. Body text stays Geist. */
const marcellus = Marcellus({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-marcellus",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} | Villas in Lovina, North Bali`,
    template: `%s | ${SHORT_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: KEYWORDS,
  authors: [{ name: DEVELOPER }],
  creator: DEVELOPER,
  publisher: DEVELOPER,
  category: "real estate",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_GB",
    url: "/",
    title: `${SITE_NAME} | Villas in Lovina, North Bali`,
    description: DEFAULT_DESCRIPTION,
  },
  twitter: { card: "summary_large_image", title: `${SITE_NAME} | Villas in Lovina, North Bali`, description: DEFAULT_DESCRIPTION },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  appleWebApp: { capable: true, title: SHORT_NAME, statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false, email: false, address: false },
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
};

export const viewport: Viewport = {
  themeColor: "#f3efe8",
  colorScheme: "light",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const settings = await getSettings();

  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable} ${marcellus.variable}`}>
      <body className="flex min-h-svh flex-col">
        <JsonLd data={siteGraph(settings)} />
        <SmoothScroll />
        <CurrencyProvider rates={settings.fxRates}>
          <TooltipProvider delayDuration={150}>{children}</TooltipProvider>
        </CurrencyProvider>
        <Toaster theme="light" position="top-center" />
      </body>
    </html>
  );
}
