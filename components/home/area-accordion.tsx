"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowUpRightIcon } from "lucide-react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { formatDriveTime } from "@/lib/labels";

export type AreaSlice = {
  slug: string;
  name: string;
  description: string;
  coverUrl: string;
  toBeachMinutes: number | null;
  toAirportMinutes: number | null;
  listings: number;
};

/**
 * Horizontal accordion of areas: tall photo slices, the active one widens (hover or keyboard
 * focus). On phones every slice is a full-width card with its details visible.
 */
export function AreaAccordion({ areas }: { areas: AreaSlice[] }) {
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from(el.children, {
          yPercent: 12,
          autoAlpha: 0,
          duration: 1.3,
          stagger: 0.09,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 82%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <ul ref={ref} className="flex flex-col gap-3 md:h-[clamp(30rem,72vh,40rem)] md:flex-row md:gap-2">
      {areas.map((a, i) => {
        const open = i === active;
        return (
          <li
            key={a.slug}
            data-active={open}
            onMouseEnter={() => setActive(i)}
            className="group/slice relative isolate min-w-0 overflow-hidden rounded-xl md:grow md:basis-0 md:transition-[flex-grow] md:duration-700 md:ease-(--ease-expo) md:data-[active=true]:grow-[3.4]"
          >
            <div className="absolute inset-0 -z-10">
              <Image
                src={a.coverUrl}
                alt=""
                fill
                sizes="(min-width: 768px) 55vw, 100vw"
                className="object-cover transition-transform duration-1000 ease-(--ease-expo) group-hover/slice:scale-[1.04]"
              />
            </div>
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-[radial-gradient(130%_90%_at_0%_100%,rgb(22_20_18/0.88)_0%,rgb(22_20_18/0.45)_50%,rgb(22_20_18/0.12)_100%)]"
            />
            <Link
              href={`/properties?area=${a.slug}`}
              onFocus={() => setActive(i)}
              className="flex h-full min-h-[19rem] flex-col justify-end p-5 text-background focus-visible:outline-offset-[-4px] sm:p-7"
            >
              <h3 className="text-h3 whitespace-nowrap md:text-[1.75rem]">{a.name}</h3>
              <div className="mt-3 w-full transition-[opacity,translate] duration-700 ease-(--ease-expo) md:w-[min(24rem,38vw)] md:translate-y-3 md:opacity-0 md:group-data-[active=true]/slice:translate-y-0 md:group-data-[active=true]/slice:opacity-100">
                <p className="max-w-sm text-sm leading-relaxed text-background/80">{a.description}</p>
                <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-background/20 pt-4 text-sm">
                  {a.toBeachMinutes !== null && (
                    <div>
                      <dt className="text-background/65">To the beach</dt>
                      <dd className="mt-0.5 text-base tabular-nums">{formatDriveTime(a.toBeachMinutes)}</dd>
                    </div>
                  )}
                  {a.toAirportMinutes !== null && (
                    <div>
                      <dt className="text-background/65">To the airport</dt>
                      <dd className="mt-0.5 text-base tabular-nums">{formatDriveTime(a.toAirportMinutes)}</dd>
                    </div>
                  )}
                </dl>
                <p className="mt-5 inline-flex items-center gap-2 text-sm font-medium">
                  {a.listings === 0 ? "No listings right now" : `See ${a.listings} ${a.listings === 1 ? "listing" : "listings"}`}
                  <ArrowUpRightIcon className="size-4" />
                </p>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
