import type { ReactNode } from "react";
import { getSettings } from "@/lib/data";
import { whatsappLink } from "@/lib/whatsapp";
import { Header } from "./header";
import { Footer } from "./footer";
import { WhatsAppFloat } from "./whatsapp-float";
import { Analytics } from "./analytics";

export async function SiteChrome({ overlay = false, children }: { overlay?: boolean; children: ReactNode }) {
  const settings = await getSettings();
  const wa = whatsappLink(settings.whatsapp, "Hi Lovina Sky, I have a question about the villas.");
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[60] rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Header overlay={overlay} whatsappHref={wa} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer settings={settings} />
      <WhatsAppFloat href={wa} />
      <Analytics gaId={process.env.NEXT_PUBLIC_GA_ID} pixelId={process.env.NEXT_PUBLIC_META_PIXEL_ID} />
    </>
  );
}
