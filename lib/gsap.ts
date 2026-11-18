"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

// Loaded lazily through `loadGsap()` in components/motion/use-motion.ts, never imported statically,
// so GSAP stays out of the bundle that has to run before the page becomes interactive.
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  gsap.defaults({ ease: "power3.out", duration: 1 });
}

/** Media query used with gsap.matchMedia() so every effect is skipped for reduced motion. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

export { gsap, ScrollTrigger, SplitText };
