"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent } from "react";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import type { Testimonial } from "@/lib/types";

/** Position of each photo in the overlapping pile, by distance from the active one. */
const PILE = [
  { x: 0, y: 0, scale: 1, z: 30, opacity: 1 },
  { x: 30, y: -4, scale: 0.88, z: 20, opacity: 1 },
  { x: 54, y: -8, scale: 0.76, z: 10, opacity: 1 },
];
const HIDDEN = { x: 54, y: -8, scale: 0.7, z: 0, opacity: 0 };

export function TestimonialCarousel({ testimonials }: { testimonials: Testimonial[] }) {
  const [active, setActive] = useState(0);
  const quoteRef = useRef<HTMLDivElement>(null);
  const firstRun = useRef(true);
  const n = testimonials.length;

  useGSAP(
    () => {
      if (firstRun.current) {
        firstRun.current = false;
        return;
      }
      const el = quoteRef.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from(el.children, { y: 18, autoAlpha: 0, duration: 0.9, stagger: 0.06, ease: "expo.out" });
      });
      return () => mm.revert();
    },
    { dependencies: [active], scope: quoteRef },
  );

  if (n === 0) return null;
  const go = (step: number) => setActive((i) => (i + step + n) % n);
  const current = testimonials[active];

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowLeft") go(-1);
    if (e.key === "ArrowRight") go(1);
  }

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="What buyers told us"
      onKeyDown={onKeyDown}
      className="grid items-center gap-12 md:grid-cols-12 md:gap-8"
    >
      <div aria-hidden="true" className="relative mx-auto aspect-[5/6] w-full max-w-sm md:col-span-5 md:max-w-none">
        {testimonials.map((t, i) => {
          const pos = PILE[(i - active + n) % n] ?? HIDDEN;
          return (
            <div
              key={t.id}
              className="absolute bottom-0 left-0 aspect-[3/4] w-[64%] origin-bottom overflow-hidden rounded-xl bg-secondary shadow-soft transition-[transform,opacity] duration-[900ms] ease-(--ease-expo)"
              style={{
                transform: `translate(${pos.x}%, ${pos.y}%) scale(${pos.scale})`,
                zIndex: pos.z,
                opacity: pos.opacity,
              }}
            >
              <Image src={t.photoUrl} alt="" fill sizes="(min-width: 768px) 26vw, 64vw" className="object-cover" />
            </div>
          );
        })}
      </div>

      <div className="md:col-span-6 md:col-start-7">
        <div ref={quoteRef} aria-live="polite" aria-atomic="true" className="min-h-[16rem] sm:min-h-[13rem]">
          <blockquote className="text-h3 font-light text-pretty md:text-[clamp(1.5rem,1.1rem+1vw,2.125rem)] md:leading-[1.3]">
            <p>{current.quote}</p>
          </blockquote>
          <p className="mt-8 text-base font-medium">{current.name}</p>
          <p className="mt-1 text-sm text-muted-foreground">{current.detail}</p>
        </div>

        {n > 1 && (
          <div className="mt-10 flex items-center gap-3 border-t border-border pt-6">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous testimonial"
              className="grid size-12 place-items-center rounded-full border border-border text-foreground transition-colors hover:border-foreground hover:bg-foreground hover:text-background"
            >
              <ArrowLeftIcon className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next testimonial"
              className="grid size-12 place-items-center rounded-full border border-border text-foreground transition-colors hover:border-foreground hover:bg-foreground hover:text-background"
            >
              <ArrowRightIcon className="size-4" />
            </button>
            <p className="ml-auto text-sm text-muted-foreground tabular-nums">
              {active + 1} of {n}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
