import type { ReactNode } from "react";

/** Mobile replacement for the sticky price card (PRD P0-3). `data-mobile-cta` lifts the WhatsApp float above it. */
export function MobileCtaBar({ children }: { children: ReactNode }) {
  return (
    <div
      data-mobile-cta
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-card/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-12px_32px_-12px_rgb(26_23_20/0.14)] backdrop-blur-xl lg:hidden"
    >
      <div className="mx-auto flex max-w-xl items-center gap-2">{children}</div>
    </div>
  );
}
