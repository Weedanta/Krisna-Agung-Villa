"use client";

import { Children, useRef, type ReactNode } from "react";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/**
 * Cards that slide up and stack on top of each other while scrolling. Each card stays pinned
 * (CSS sticky) and the ones underneath shrink and dim slightly as the next one covers them.
 * On small screens or reduced motion they render as a normal vertical list.
 */
export function StackCards({ children, className, top = 96 }: { children: ReactNode; className?: string; top?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const items = Children.toArray(children);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const cards = gsap.utils.toArray<HTMLElement>("[data-stack-card]", el);
      const mm = gsap.matchMedia();
      mm.add(`${MOTION_OK} and (min-width: 768px)`, () => {
        cards.forEach((card, i) => {
          const next = cards[i + 1];
          if (!next) return;
          gsap.to(card.firstElementChild, {
            scale: 0.94,
            opacity: 0.55,
            ease: "none",
            scrollTrigger: { trigger: next, start: `top bottom`, end: `top ${top + 24}px`, scrub: true },
          });
        });
        ScrollTrigger.refresh();
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [items.length] },
  );

  return (
    <div ref={ref} className={cn("grid gap-6 md:gap-0", className)}>
      {items.map((child, i) => (
        <div key={i} data-stack-card className="md:sticky md:pb-10" style={{ top: `${top + i * 14}px` }}>
          <div className="origin-top will-change-transform">{child}</div>
        </div>
      ))}
    </div>
  );
}
