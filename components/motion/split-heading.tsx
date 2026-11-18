"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useMotion } from "./use-motion";

type SplitHeadingProps = {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  /**
   * "load" rises in with a CSS animation as soon as it paints (page heroes: no JavaScript, so the
   * headline is never held back waiting for hydration). "scroll" splits into lines that rise out
   * of a mask when the heading enters the viewport.
   */
  trigger?: "load" | "scroll";
  delay?: number;
};

/** Headline whose lines rise out of a mask, one after another. Text stays real, selectable HTML. */
export function SplitHeading({ children, as: Tag = "h2", className, trigger = "scroll", delay = 0 }: SplitHeadingProps) {
  const ref = useRef<HTMLElement>(null);
  const onLoad = trigger === "load";

  useMotion(
    ref,
    ({ gsap, SplitText, MOTION_OK }, el) => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const isHeading = /^H[1-6]$/.test(el.tagName);
        const split = SplitText.create(el, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          // Headings may carry aria-label; other elements (the footer <p>) may not.
          aria: isHeading ? "auto" : "none",
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 110,
              duration: 1.2,
              delay,
              stagger: 0.09,
              ease: "expo.out",
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            }),
        });
        return () => split.revert();
      });
      return () => mm.revert();
    },
    [delay],
    { enabled: !onLoad },
  );

  return (
    <Tag
      ref={ref}
      className={cn(className, onLoad && "animate-rise")}
      style={onLoad && delay ? { animationDelay: `${delay}s` } : undefined}
    >
      {children}
    </Tag>
  );
}
