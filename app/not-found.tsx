import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/site/logo";
import { photo, PHOTOS } from "@/lib/seed";

// Rendered outside the site chrome, so it carries its own way home.
export default function NotFound() {
  return (
    <main className="relative isolate flex min-h-svh flex-col overflow-hidden bg-surface-dark text-background">
      <div className="absolute inset-0 -z-10">
        <Image src={photo(PHOTOS.oceanSunset, 2000)} alt="" fill priority sizes="100vw" className="animate-kenburns object-cover" />
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(120%_90%_at_20%_100%,rgb(22_20_18/0.9),rgb(22_20_18/0.5)_60%,rgb(22_20_18/0.25))]"
      />

      <div className="container-page flex items-center justify-between pt-6 md:pt-8">
        <Logo tone="light" />
      </div>

      <div className="container-page flex flex-1 flex-col justify-end pt-24 pb-16 md:pb-24">
        <p aria-hidden="true" className="animate-rise text-[clamp(6rem,4rem+12vw,16rem)] leading-[0.85] font-extralight tracking-[-0.06em] text-background/90">
          404
        </p>
        <h1 className="mt-8 max-w-3xl animate-rise text-h1 text-balance [animation-delay:120ms]">This page isn&apos;t here any more</h1>
        <p className="mt-6 max-w-lg animate-rise text-lead text-background/80 [animation-delay:240ms]">
          The property may have been sold or the link mistyped. Our current villas and land are one click away.
        </p>
        <div className="mt-10 flex animate-rise flex-wrap gap-3 [animation-delay:360ms]">
          <Button asChild size="xl" variant="light">
            <Link href="/properties">Browse properties</Link>
          </Button>
          <Button asChild size="xl" variant="outline-light">
            <Link href="/">Back to the home page</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
