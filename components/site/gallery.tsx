"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import Lightbox from "yet-another-react-lightbox";
import Counter from "yet-another-react-lightbox/plugins/counter";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/counter.css";
import { ImagesIcon } from "lucide-react";
import type { PropertyImage } from "@/lib/types";
import { formatDate } from "@/lib/labels";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Cinematic lead photo with two stacked frames beside it (md+) and a thumbnail strip for the
 * rest; fullscreen lightbox with swipe and a "3 / 24" counter (PRD P0-3).
 */
export function Gallery({ images, title }: { images: PropertyImage[]; title: string }) {
  const [index, setIndex] = useState(-1);
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const zooms = gsap.utils.toArray<HTMLElement>("[data-zoom]", el);
        gsap.fromTo(zooms, { scale: 1.14 }, { scale: 1, duration: 2.2, ease: "expo.out", stagger: 0.12, clearProps: "transform" });
        const side = gsap.utils.toArray<HTMLElement>("[data-side-tile]", el);
        gsap.fromTo(
          side,
          { clipPath: "inset(0% 0% 100% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.out", stagger: 0.14, delay: 0.15, clearProps: "clipPath" },
        );
        const drift = el.querySelector<HTMLElement>("[data-drift]");
        if (drift) {
          gsap.fromTo(
            drift,
            { yPercent: 0 },
            { yPercent: 7, ease: "none", scrollTrigger: { trigger: el, start: "top 15%", end: "bottom top", scrub: true } },
          );
        }
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  if (images.length === 0) return null;

  const [lead, ...others] = images;
  const side = others.slice(0, 2);
  const latestPhoto = images.map((i) => i.takenAt).filter(Boolean).sort().at(-1);
  const label = (i: number, img: PropertyImage) => `Open photo ${i + 1} of ${images.length}: ${img.alt || title}`;

  return (
    <div ref={ref}>
      <div className={cn("grid gap-2 md:h-[min(76vh,720px)] md:gap-3", side.length > 0 && "md:grid-cols-12 md:grid-rows-[3fr_2fr]")}>
        <button
          type="button"
          onClick={() => setIndex(0)}
          aria-label={label(0, lead)}
          className={cn(
            "group relative aspect-[4/5] overflow-hidden rounded-xl bg-secondary sm:aspect-[4/3] md:aspect-auto",
            side.length > 0 && "md:col-span-8 md:row-span-2",
          )}
        >
          <div data-drift className="absolute inset-x-0 -top-[4%] -bottom-[4%]">
            <div data-zoom className="absolute inset-0">
              <Image
                src={lead.url}
                alt={lead.alt || title}
                fill
                priority
                sizes="(min-width: 768px) 66vw, 100vw"
                className="object-cover transition-transform duration-700 ease-(--ease-expo) group-hover:scale-[1.04]"
              />
            </div>
          </div>
        </button>

        {side.map((img, i) => (
          <button
            key={img.id}
            type="button"
            data-side-tile
            onClick={() => setIndex(i + 1)}
            aria-label={label(i + 1, img)}
            className={cn(
              "group relative hidden overflow-hidden rounded-xl bg-secondary md:block md:col-span-4",
              side.length === 1 && "md:row-span-2",
            )}
          >
            <div data-zoom className="absolute inset-0">
              <Image
                src={img.url}
                alt={img.alt || title}
                fill
                sizes="33vw"
                className="object-cover transition-transform duration-700 ease-(--ease-expo) group-hover:scale-[1.04]"
              />
            </div>
          </button>
        ))}
      </div>

      {images.length > 1 && (
        <ul className="mt-2 flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1 [scrollbar-width:none] md:mt-3 md:gap-3 [&::-webkit-scrollbar]:hidden">
          {images.map((img, i) => (
            <li key={img.id} className={cn("shrink-0 snap-start", i === 0 && "hidden", i < 3 && "md:hidden")}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={label(i, img)}
                className="group relative block aspect-[4/3] w-28 overflow-hidden rounded-lg bg-secondary sm:w-36 md:w-44"
              >
                <Image
                  src={img.url}
                  alt=""
                  fill
                  sizes="176px"
                  className="object-cover transition-transform duration-700 ease-(--ease-expo) group-hover:scale-[1.04]"
                />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <p className="text-label">
          {latestPhoto ? `Photos taken ${formatDate(latestPhoto, { month: "long", year: "numeric" })}` : `${images.length} photos`}
        </p>
        <Button type="button" variant="outline" size="xl" className="h-11 rounded-full px-5" onClick={() => setIndex(0)}>
          <ImagesIcon strokeWidth={1.5} /> View all {images.length} photos
        </Button>
      </div>

      <Lightbox
        open={index >= 0}
        index={Math.max(index, 0)}
        close={() => setIndex(-1)}
        plugins={[Counter]}
        counter={{ container: { style: { top: "unset", bottom: 0 } } }}
        slides={images.map((img) => ({ src: img.url, alt: img.alt || title }))}
        styles={{ container: { backgroundColor: "rgba(22, 20, 18, 0.97)" } }}
      />
    </div>
  );
}
