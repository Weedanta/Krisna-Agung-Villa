"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { GA_ID_PATTERN, PIXEL_ID_PATTERN, rememberCampaign, track } from "@/lib/analytics";

/**
 * GA4 and Meta Pixel for the public site, loaded only when their IDs are set. Also remembers the
 * UTM campaign a visitor arrived from and records every WhatsApp click as a contact event.
 */
export function Analytics({ gaId, pixelId }: { gaId?: string; pixelId?: string }) {
  const ga = gaId && GA_ID_PATTERN.test(gaId) ? gaId : null;
  const pixel = pixelId && PIXEL_ID_PATTERN.test(pixelId) ? pixelId : null;
  const pathname = usePathname();
  const firstView = useRef(true);

  useEffect(() => {
    rememberCampaign(window.location.search);
  }, [pathname]);

  // GA4 records client-side navigations itself; the Pixel needs a PageView per route change.
  useEffect(() => {
    if (firstView.current) {
      firstView.current = false;
      return;
    }
    window.fbq?.("track", "PageView");
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.('a[href*="wa.me/"]');
      if (link) track("whatsapp_click", { link_location: window.location.pathname, link_text: link.textContent?.trim().slice(0, 60) });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return (
    <>
      {ga && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga}');`}
          </Script>
        </>
      )}
      {pixel && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixel}');fbq('track','PageView');`}
        </Script>
      )}
    </>
  );
}
