"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { useMotion } from "./use-motion";

type RevealProps = {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  /** Animate direct children one after another instead of the wrapper as a whole. */
  stagger?: number;
  y?: number;
  delay?: number;
  /** Viewport position (ScrollTrigger "start") at which the reveal plays. */
  start?: string;
};

/** Fades and lifts content into place the first time it scrolls into view. */
export function Reveal({ children, as: Tag = "div", className, stagger, y = 32, delay = 0, start = "top 85%" }: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useMotion(
    ref,
    ({ gsap, MOTION_OK }, el) => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const targets = stagger !== undefined ? Array.from(el.children) : el;
        gsap.from(targets, {
          y,
          autoAlpha: 0,
          duration: 1.1,
          delay,
          stagger: stagger ?? 0,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start, once: true },
        });
      });
      return () => mm.revert();
    },
    [stagger, y, delay, start],
  );

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
