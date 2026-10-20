"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";

/**
 * Full-bleed hero photograph. The outer frame stays put behind the content (negative z-index);
 * only the inner layer moves: a slow settle from 1.12 on load, then a gentle parallax on scroll.
 */
export function HeroMedia({ src, alt }: { src: string; alt: string }) {
  const frame = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = frame.current;
      const inner = el?.querySelector<HTMLElement>("[data-hero-inner]");
      if (!el || !inner) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(inner, { scale: 1.12 }, { scale: 1, duration: 2.8, ease: "expo.out" });
        gsap.to(inner, {
          yPercent: 14,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
        });
      });
      return () => mm.revert();
    },
    { scope: frame },
  );

  return (
    <div ref={frame} className="absolute inset-0 -z-10 overflow-hidden">
      <div data-hero-inner className="absolute inset-0 will-change-transform">
        <Image src={src} alt={alt} fill priority sizes="100vw" className="object-cover" />
      </div>
    </div>
  );
}
