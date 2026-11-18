"use client";

import { useRef, type ElementType } from "react";
import { useMotion } from "./use-motion";

/**
 * Paragraph whose words darken from stone to ink as the reader scrolls past it.
 * Pass plain text; the words are split on the client. The starting tone is the muted
 * foreground, so the text stays readable (and passes contrast) before it is scrubbed.
 */
export function ScrubText({ text, as: Tag = "p", className }: { text: string; as?: ElementType; className?: string }) {
  const ref = useRef<HTMLElement>(null);

  useMotion(ref, ({ gsap, SplitText, MOTION_OK }, el) => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const styles = getComputedStyle(el);
      const ink = styles.color;
      const stone = styles.getPropertyValue("--muted-foreground").trim() || ink;
      // aria "none": a <p> may not carry aria-label, and the words stay plain readable text.
      const split = SplitText.create(el, { type: "words", tag: "span", aria: "none" });
      gsap.fromTo(
        split.words,
        { color: stone },
        {
          color: ink,
          ease: "none",
          stagger: 0.08,
          scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: 0.6 },
        },
      );
      return () => split.revert();
    });
    return () => mm.revert();
  });

  return (
    <Tag ref={ref} className={className}>
      {text}
    </Tag>
  );
}
