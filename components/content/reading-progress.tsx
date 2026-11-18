"use client";

import { useRef, type ReactNode } from "react";
import { useMotion } from "@/components/motion/use-motion";

/**
 * Thin bar along the top edge of the viewport that fills as the reader moves through the
 * wrapped article. Driven by ScrollTrigger; with reduced motion it still tracks the scroll
 * position but without easing.
 */
export function ReadingProgress({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useMotion(
    ref,
    ({ gsap, MOTION_OK }, el) => {
      const fill = bar.current;
      if (!fill) return;
      const mm = gsap.matchMedia();
      const track = (scrub: number | boolean) =>
        gsap.fromTo(
          fill,
          { scaleX: 0 },
          { scaleX: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 30%", end: "bottom 70%", scrub } },
        );
      mm.add(MOTION_OK, () => {
        track(0.4);
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        track(true);
      });
      return () => mm.revert();
    },
    [],
    { eager: true },
  );

  return (
    <div ref={ref} className={className}>
      <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[3px] bg-transparent">
        <div ref={bar} className="h-full origin-left scale-x-0 bg-accent" />
      </div>
      {children}
    </div>
  );
}
