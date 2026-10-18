import type { ReactNode } from "react";

/** Mobile replacement for the sticky price card (PRD P0-3). `data-mobile-cta` lifts the WhatsApp float above it. */
export function MobileCtaBar({ children }: { children: ReactNode }) {
  return (
    <div
      data-mobile-cta
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 px-4 py-3 shadow-[0_-8px_24px_rgb(43_33_24/0.06)] backdrop-blur lg:hidden"
    >
      <div className="mx-auto flex max-w-xl items-center gap-3">{children}</div>
    </div>
  );
}
