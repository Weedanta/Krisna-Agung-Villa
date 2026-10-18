"use client";

import Image from "next/image";
import { useState } from "react";
import Lightbox from "yet-another-react-lightbox";
import Counter from "yet-another-react-lightbox/plugins/counter";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/counter.css";
import { ImagesIcon } from "lucide-react";
import type { PropertyImage } from "@/lib/types";
import { formatDate } from "@/lib/labels";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** 1 large + 4 small on desktop, single swipeable image on mobile; fullscreen lightbox (PRD P0-3). */
export function Gallery({ images, title }: { images: PropertyImage[]; title: string }) {
  const [index, setIndex] = useState(-1);
  if (images.length === 0) return null;

  const tiles = images.slice(0, 5);
  const latestPhoto = images.map((i) => i.takenAt).filter(Boolean).sort().at(-1);

  return (
    <div className="relative">
      <div className="grid gap-2 md:h-[min(68vh,620px)] md:grid-cols-4 md:grid-rows-2">
        {tiles.map((img, i) => (
          <button
            key={img.id}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Open photo ${i + 1} of ${images.length}: ${img.alt || title}`}
            className={cn(
              "group relative overflow-hidden bg-secondary",
              i === 0 ? "aspect-[4/3] md:col-span-2 md:row-span-2 md:aspect-auto md:rounded-l-lg" : "hidden md:block",
              i === 2 && "md:rounded-tr-lg",
              i === 4 && "md:rounded-br-lg",
              tiles.length < 5 && i === tiles.length - 1 && i > 0 && "md:rounded-r-lg",
            )}
          >
            <Image
              src={img.url}
              alt={img.alt || title}
              fill
              priority={i === 0}
              sizes={i === 0 ? "(min-width: 768px) 50vw, 100vw" : "25vw"}
              className="object-cover transition-transform duration-700 ease-(--ease-soft) group-hover:scale-[1.03]"
            />
          </button>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between gap-4 text-xs text-muted-foreground md:absolute md:right-4 md:bottom-4 md:mt-0">
        {latestPhoto && <span className="md:hidden">Photos taken {formatDate(latestPhoto, { month: "long", year: "numeric" })}</span>}
        <Button type="button" variant="light" size="xl" className="h-10 px-4 shadow-soft" onClick={() => setIndex(0)}>
          <ImagesIcon /> View all {images.length} photos
        </Button>
      </div>
      {latestPhoto && (
        <p className="mt-2 hidden text-xs text-muted-foreground md:block">
          Photos taken {formatDate(latestPhoto, { month: "long", year: "numeric" })}
        </p>
      )}

      <Lightbox
        open={index >= 0}
        index={Math.max(index, 0)}
        close={() => setIndex(-1)}
        plugins={[Counter]}
        counter={{ container: { style: { top: "unset", bottom: 0 } } }}
        slides={images.map((img) => ({ src: img.url, alt: img.alt || title }))}
        styles={{ container: { backgroundColor: "rgba(31, 26, 21, 0.96)" } }}
      />
    </div>
  );
}
