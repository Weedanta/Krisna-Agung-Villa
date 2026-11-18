"use client";

import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useMotion } from "./use-motion";

/**
 * Frame for a photograph that grows from 86% to full size as it enters, with a slow inner
 * parallax, and dims as it leaves the top of the viewport. Put a next/image with `fill` inside.
 */
export function ScaleImage({ children, className, fadeOut = true }: { children: ReactNode; className?: string; fadeOut?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  useMotion(
    ref,
    ({ gsap, MOTION_OK }, el) => {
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
    [fadeOut],
    // Its scrub starts at "top bottom", so set it up a full screen ahead.
    { rootMargin: "100% 0px" },
  );

  return (
    <div ref={ref} className={cn("relative overflow-hidden will-change-transform", className)}>
      <div data-scale-inner className="absolute -inset-y-[8%] inset-x-0">
        {children}
      </div>
    </div>
  );
}
