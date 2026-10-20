import Image from "next/image";
import type { ReactNode } from "react";
import { SplitHeading } from "@/components/motion/split-heading";
import { cn } from "@/lib/utils";

/**
 * Opening band for inner pages. Without an image: a large headline on the page colour.
 * With an image: a tall photograph with the headline set over its lower edge (the floating
 * header sits on top of it).
 */
export function PageHero({
  title,
  intro,
  imageUrl,
  imageAlt = "",
  children,
  className,
}: {
  title: ReactNode;
  intro?: ReactNode;
  imageUrl?: string;
  imageAlt?: string;
  children?: ReactNode;
  className?: string;
}) {
  if (imageUrl) {
    return (
      <section className={cn("relative isolate -mt-[4.25rem] flex min-h-[78svh] items-end overflow-hidden bg-surface-dark text-background md:-mt-20", className)}>
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <Image src={imageUrl} alt={imageAlt} fill priority sizes="100vw" className="animate-kenburns object-cover" />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(120%_80%_at_20%_100%,rgb(22_20_18/0.85),rgb(22_20_18/0.2)_60%,transparent)]"
        />
        <div className="container-page w-full pt-40 pb-14 md:pb-20">
          <SplitHeading as="h1" trigger="load" className="max-w-5xl text-h1 text-balance">
            {title}
          </SplitHeading>
          {intro && <p className="mt-6 max-w-xl animate-rise text-lead text-background/80 [animation-delay:300ms]">{intro}</p>}
          {children}
        </div>
      </section>
    );
  }

  return (
    <section className={cn("container-page pt-16 pb-12 md:pt-24 md:pb-16", className)}>
      <SplitHeading as="h1" trigger="load" className="max-w-5xl text-h1 text-balance">
        {title}
      </SplitHeading>
      {intro && <p className="mt-6 max-w-2xl animate-rise text-lead text-pretty text-muted-foreground [animation-delay:300ms]">{intro}</p>}
      {children}
    </section>
  );
}
