"use client";

import { useRef, type ReactNode } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/**
 * Frame for a photograph that grows from 86% to full size as it enters, with a slow inner
 * parallax, and dims as it leaves the top of the viewport. Put a next/image with `fill` inside.
 */
export function ScaleImage({ children, className, fadeOut = true }: { children: ReactNode; className?: string; fadeOut?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const inner = el.querySelector<HTMLElement>("[data-scale-inner]");
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(el, { scale: 0.86 }, { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 35%", scrub: true } });
        if (inner) {
          gsap.fromTo(inner, { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
        }
        if (fadeOut) {
          gsap.to(el, { opacity: 0.25, ease: "none", scrollTrigger: { trigger: el, start: "bottom 45%", end: "bottom top", scrub: true } });
        }
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={cn("relative overflow-hidden will-change-transform", className)}>
      <div data-scale-inner className="absolute -inset-y-[8%] inset-x-0">
        {children}
      </div>
    </div>
  );
}
