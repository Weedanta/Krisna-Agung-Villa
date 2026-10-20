"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export type SectionNavItem = { href: `#${string}`; label: string };

/**
 * "On this page" list for the long-read detail page. Highlights the section currently in view.
 * `layout="rail"` is the vertical desktop version, `layout="row"` a wrapping row for small screens.
 */
export function SectionNav({ items, layout = "rail", className }: { items: SectionNavItem[]; layout?: "rail" | "row"; className?: string }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    if (layout !== "rail") return;
    const targets = items.map((i) => document.querySelector<HTMLElement>(i.href)).filter((el): el is HTMLElement => el !== null);
    if (targets.length === 0) return;
    const visible = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.set(e.target.id, e.boundingClientRect.top);
          else visible.delete(e.target.id);
        }
        const first = targets.find((t) => visible.has(t.id));
        if (first) setActive(`#${first.id}`);
      },
      { rootMargin: "-30% 0px -55% 0px" },
    );
    targets.forEach((t) => observer.observe(t));
    return () => observer.disconnect();
  }, [items, layout]);

  if (layout === "row") {
    return (
      <nav aria-label="On this page" className={className}>
        <ul className="flex flex-wrap gap-2">
          {items.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                className="inline-flex h-11 items-center rounded-full border border-border px-4 text-sm text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    );
  }

  return (
    <nav aria-label="On this page" className={className}>
      <ul className="grid">
        {items.map((item) => {
          const current = active === item.href;
          return (
            <li key={item.href}>
              <a
                href={item.href}
                aria-current={current ? "location" : undefined}
                className={cn(
                  "group flex min-h-9 items-center gap-3 text-sm transition-colors duration-300",
                  current ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-px bg-current transition-[width] duration-500 ease-(--ease-expo)",
                    current ? "w-8" : "w-3 group-hover:w-5",
                  )}
                />
                {item.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
