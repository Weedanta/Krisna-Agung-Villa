"use client";

import Image from "next/image";
import { useRef } from "react";
import { useMotion } from "@/components/motion/use-motion";

/**
 * Full-bleed hero photograph. The outer frame stays put behind the content (negative z-index);
 * only the inner layer moves, with a gentle parallax on scroll. The photo paints at its final
 * size straight away (no zoom-in on load), so the first screen settles immediately.
 */
export function HeroMedia({ src, alt }: { src: string; alt: string }) {
  const frame = useRef<HTMLDivElement>(null);

  useMotion(frame, ({ gsap, MOTION_OK }, el) => {
    const inner = el.querySelector<HTMLElement>("[data-hero-inner]");
    if (!inner) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.to(inner, {
        yPercent: 14,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
      });
    });
    return () => mm.revert();
  });

  return (
    <div ref={frame} className="absolute inset-0 -z-10 overflow-hidden">
      <div data-hero-inner className="absolute inset-0 will-change-transform">
        <Image src={src} alt={alt} fill priority sizes="100vw" className="object-cover" />
      </div>
    </div>
  );
}
