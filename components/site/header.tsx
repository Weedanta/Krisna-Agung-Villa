"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MenuIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Logo } from "./logo";
import { CurrencySwitcher } from "./currency";
import { WhatsAppIcon } from "./icons";
import { NAV } from "./nav";
import { cn } from "@/lib/utils";

/**
 * `overlay` sits transparently over a full-bleed hero and turns solid after 80px of scroll
 * (PRD §10.5). Pages without a hero use the solid variant from the start.
 */
export function Header({ overlay = false, whatsappHref }: { overlay?: boolean; whatsappHref: string }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!overlay) return;
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [overlay]);

  const transparent = overlay && !scrolled;

  return (
    <header
      className={cn(
        "inset-x-0 top-0 z-50 transition-[background-color,box-shadow,color] duration-500 ease-(--ease-soft)",
        overlay ? "fixed" : "sticky",
        transparent
          ? "bg-transparent text-background"
          : "bg-background/90 text-foreground shadow-[0_1px_0_var(--border)] backdrop-blur-md",
      )}
    >
      <div className="container-page flex h-20 items-center justify-between gap-6">
        <Logo tone={transparent ? "light" : "dark"} />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="relative text-sm font-medium tracking-wide whitespace-nowrap after:absolute after:-bottom-1 after:left-0 after:h-px after:w-0 after:bg-current after:transition-all after:duration-300 hover:after:w-full"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <CurrencySwitcher tone={transparent ? "light" : "dark"} />
          <Button asChild size="xl" variant={transparent ? "outline-light" : "default"} className="hidden h-10 px-5 sm:inline-flex">
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon className="size-4" />
              WhatsApp
            </a>
          </Button>

          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon-lg"
                className={cn("lg:hidden", transparent && "text-background hover:bg-background/10 hover:text-background")}
                aria-label="Open menu"
              >
                <MenuIcon className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[86vw] max-w-sm bg-background">
              <SheetHeader className="border-b border-border pb-6">
                <SheetTitle className="sr-only">Menu</SheetTitle>
                <SheetDescription className="sr-only">Site navigation</SheetDescription>
                <Logo />
              </SheetHeader>
              <nav aria-label="Mobile" className="px-4">
                <ul className="flex flex-col">
                  {NAV.map((item) => (
                    <li key={item.href} className="border-b border-border/70">
                      <SheetClose asChild>
                        <Link href={item.href} className="block py-4 font-display text-[1.75rem] leading-none">
                          {item.label}
                        </Link>
                      </SheetClose>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="mt-auto p-4">
                <Button asChild size="xl" className="w-full">
                  <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                    <WhatsAppIcon className="size-4" />
                    Chat on WhatsApp
                  </a>
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
