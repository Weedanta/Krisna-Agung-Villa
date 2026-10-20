"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { SearchIcon, XIcon } from "lucide-react";
import { FAQ_CATEGORY_LABEL } from "@/lib/labels";
import type { Faq, FaqCategory } from "@/lib/types";
import { FaqAccordion, faqAnchor } from "./faq-accordion";
import { cn } from "@/lib/utils";

const ORDER: FaqCategory[] = ["ownership_legal", "costs_tax", "process", "rental", "after_purchase"];

const subscribeHash = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};

/**
 * Searchable FAQ grouped by category (PRD P0-5). On desktop the category list stays beside the
 * answers and follows the reader; every question keeps its #q-<id> anchor, and opening the page
 * on such an anchor opens that answer.
 */
export function FaqBrowser({ faqs }: { faqs: Faq[] }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<FaqCategory>(ORDER[0]);
  const hash = useSyncExternalStore(subscribeHash, () => window.location.hash, () => "");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return faqs;
    return faqs.filter((f) => f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q));
  }, [faqs, query]);

  const groups = ORDER.map((c) => ({ category: c, items: filtered.filter((f) => f.category === c) }));
  const visible = groups.filter((g) => g.items.length > 0);
  const linked = faqs.find((f) => `#${faqAnchor(f)}` === hash);

  // Highlight the category whose answers are currently in view.
  useEffect(() => {
    const sections = ORDER.map((c) => document.getElementById(`cat-${c}`)).filter((s): s is HTMLElement => !!s);
    if (sections.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id.replace("cat-", "") as FaqCategory);
      },
      { rootMargin: "-25% 0px -60% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [filtered]);

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
      <aside className="min-w-0 lg:col-span-3">
        <div className="lg:sticky lg:top-32">
          <label className="relative block">
            <span className="sr-only">Search the questions</span>
            <SearchIcon className="pointer-events-none absolute top-1/2 left-0 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search: lease, tax, visa"
              className="h-14 w-full border-0 border-b border-foreground/25 bg-transparent pr-10 pl-7 text-base text-foreground placeholder:text-muted-foreground focus:border-foreground [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-0 grid size-10 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:text-foreground"
              >
                <XIcon className="size-4" />
              </button>
            )}
          </label>
          <p className="mt-3 text-label" aria-live="polite">
            {query.trim() ? `${filtered.length} ${filtered.length === 1 ? "answer" : "answers"} found` : `${faqs.length} answered questions`}
          </p>

          <nav aria-label="FAQ categories" className="mt-8">
            <ul className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:-mx-10 md:px-10 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:px-0">
              {groups.map((g) => {
                const empty = g.items.length === 0;
                const current = active === g.category && !empty;
                return (
                  <li key={g.category} className="shrink-0">
                    <a
                      href={`#cat-${g.category}`}
                      aria-current={current ? "true" : undefined}
                      aria-disabled={empty || undefined}
                      tabIndex={empty ? -1 : undefined}
                      className={cn(
                        "flex min-h-11 items-center justify-between gap-4 rounded-full border px-4 text-sm whitespace-nowrap transition-colors duration-300",
                        "lg:rounded-none lg:border-0 lg:border-b lg:border-border lg:px-0 lg:py-3 lg:text-[0.9375rem]",
                        current
                          ? "border-foreground bg-foreground text-background lg:bg-transparent lg:text-foreground"
                          : "border-border text-muted-foreground hover:text-foreground",
                        empty && "pointer-events-none opacity-40",
                      )}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className={cn(
                            "hidden h-px bg-foreground transition-[width] duration-500 ease-(--ease-expo) lg:block",
                            current ? "w-5" : "w-0",
                          )}
                        />
                        {FAQ_CATEGORY_LABEL[g.category]}
                      </span>
                      <span className="font-mono text-xs tabular-nums opacity-70">{g.items.length}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </aside>

      <div className="lg:col-span-8 lg:col-start-5">
        {visible.length === 0 ? (
          <div className="border-t border-border py-16">
            <p className="text-h3">Nothing matches &quot;{query.trim()}&quot;.</p>
            <p className="mt-3 max-w-md text-body text-muted-foreground">Try a shorter word, or send us the question below and we will answer it personally.</p>
          </div>
        ) : (
          <div className="grid gap-20 md:gap-24">
            {visible.map((g) => (
              <section key={g.category} id={`cat-${g.category}`} aria-labelledby={`cat-${g.category}-title`} className="scroll-mt-32">
                <h2 id={`cat-${g.category}-title`} className="mb-8 text-h2">
                  {FAQ_CATEGORY_LABEL[g.category]}
                </h2>
                <FaqAccordion
                  key={linked?.category === g.category ? linked.id : "none"}
                  faqs={g.items}
                  defaultOpen={linked?.category === g.category ? linked.id : undefined}
                />
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
