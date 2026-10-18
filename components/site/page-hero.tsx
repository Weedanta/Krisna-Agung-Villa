import Image from "next/image";
import type { ReactNode } from "react";
import { Eyebrow } from "./section-heading";

/** Title band for inner pages. With an image it becomes a short photographic band. */
export function PageHero({
  eyebrow,
  title,
  intro,
  imageUrl,
  imageAlt = "",
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  imageUrl?: string;
  imageAlt?: string;
  children?: ReactNode;
}) {
  if (imageUrl) {
    return (
      <section className="relative isolate overflow-hidden bg-surface-dark text-background">
        <Image src={imageUrl} alt={imageAlt} fill priority sizes="100vw" className="-z-10 object-cover opacity-55" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-surface-dark/80 via-surface-dark/30 to-transparent" />
        <div className="container-page py-20 md:py-28">
          <div className="max-w-3xl animate-rise">
            <Eyebrow tone="light">{eyebrow}</Eyebrow>
            <h1 className="mt-5 text-h1 text-balance">{title}</h1>
            {intro && <p className="mt-5 max-w-2xl text-body text-background/85">{intro}</p>}
            {children}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="grain border-b border-border bg-secondary">
      <div className="container-page py-14 md:py-20">
        <div className="max-w-3xl animate-rise">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="mt-5 text-h1 text-balance">{title}</h1>
          {intro && <p className="mt-5 max-w-2xl text-body text-pretty text-muted-foreground">{intro}</p>}
          {children}
        </div>
      </div>
    </section>
  );
}
