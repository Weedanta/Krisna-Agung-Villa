"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRightIcon, MenuIcon, XIcon } from "lucide-react";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Logo } from "./logo";
import { NAV } from "./nav";
import { cn } from "@/lib/utils";

/**
 * Split navigation. Over a full-bleed hero (`overlay`) it starts transparent and condenses into a
 * floating bar once the visitor scrolls; elsewhere it is the floating bar from the start.
 */
export function Header({ overlay = false, whatsappHref }: { overlay?: boolean; whatsappHref: string }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const floating = !overlay || scrolled;
  const light = overlay && !scrolled;

  return (
    <header className={cn("inset-x-0 top-0 z-50 px-3 pt-3 md:px-5 md:pt-4", overlay ? "fixed" : "sticky")}>
      <div
        className={cn(
          "mx-auto flex h-14 items-center justify-between gap-6 rounded-full pr-2 pl-5 transition-[background-color,box-shadow,max-width,border-color] duration-700 ease-(--ease-expo) md:h-16 md:pl-7",
          floating
            ? "max-w-6xl border border-border/70 bg-card/80 shadow-soft backdrop-blur-xl"
            : "max-w-[88rem] border border-transparent bg-transparent",
        )}
      >
        <Logo tone={light ? "light" : "dark"} />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className={cn("flex items-center gap-6 text-[0.9375rem]", light ? "text-background/85" : "text-foreground/80")}>
            {NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={cn("link-draw pb-0.5 transition-colors", light ? "hover:text-background" : "hover:text-foreground")}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <Link
            href="/contact?intent=viewing"
            className={cn(
              "hidden h-10 items-center gap-1.5 rounded-full px-5 text-sm font-medium transition-colors sm:inline-flex md:h-11",
              light ? "bg-background text-foreground hover:bg-card" : "bg-foreground text-background hover:bg-primary-hover",
            )}
          >
            Site visit
            <ArrowUpRightIcon className="size-4" />
          </Link>

          <Sheet>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label="Open menu"
                className={cn(
                  "grid size-11 place-items-center rounded-full transition-colors lg:hidden",
                  light ? "text-background hover:bg-background/10" : "hover:bg-secondary",
                )}
              >
                <MenuIcon className="size-5" />
              </button>
            </SheetTrigger>
            <SheetContent
              side="right"
              showCloseButton={false}
              className="w-full border-none bg-surface-dark p-0 text-background sm:max-w-full"
            >
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <SheetDescription className="sr-only">Site navigation</SheetDescription>
              <div className="flex h-full flex-col px-6 pt-6 pb-10">
                <div className="flex items-center justify-between">
                  <Logo tone="light" />
                  <SheetClose className="grid size-11 place-items-center rounded-full hover:bg-background/10" aria-label="Close menu">
                    <XIcon className="size-5" />
                  </SheetClose>
                </div>
                <nav aria-label="Mobile" className="mt-14 flex-1">
                  <ul className="grid gap-1">
                    {NAV.map((item, i) => (
                      <li key={item.href} className="animate-rise" style={{ animationDelay: `${120 + i * 60}ms` }}>
                        <SheetClose asChild>
                          <Link href={item.href} className="block py-2 text-[2.75rem] leading-none font-light tracking-[-0.04em]">
                            {item.label}
                          </Link>
                        </SheetClose>
                      </li>
                    ))}
                  </ul>
                </nav>
                <div className="grid gap-3 text-base">
                  <SheetClose asChild>
                    <Link href="/contact?intent=viewing" className="inline-flex h-12 items-center justify-center rounded-full bg-background font-medium text-foreground">
                      Arrange a site visit
                    </Link>
                  </SheetClose>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center justify-center rounded-full border border-background/30"
                  >
                    WhatsApp us
                  </a>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
