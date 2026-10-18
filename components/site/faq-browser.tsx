"use client";

import { useMemo, useState } from "react";
import { SearchIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { FAQ_CATEGORY_LABEL } from "@/lib/labels";
import type { Faq, FaqCategory } from "@/lib/types";
import { FaqAccordion } from "./faq-accordion";
import { cn } from "@/lib/utils";

const ORDER: FaqCategory[] = ["ownership_legal", "costs_tax", "process", "rental", "after_purchase"];

/** Searchable, categorised FAQ (PRD P0-5). Every item keeps an anchor (#q-…) for deep links. */
export function FaqBrowser({ faqs }: { faqs: Faq[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<FaqCategory | "all">("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return faqs.filter(
      (f) =>
        (category === "all" || f.category === category) &&
        (!q || f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q)),
    );
  }, [faqs, query, category]);

  const groups = ORDER.map((c) => ({ category: c, items: filtered.filter((f) => f.category === c) })).filter((g) => g.items.length > 0);

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <aside className="lg:col-span-4">
        <div className="lg:sticky lg:top-28">
          <label className="relative block">
            <span className="sr-only">Search questions</span>
            <SearchIcon className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search, e.g. “lease”, “tax”, “visa”"
              className="h-12 bg-card pl-11 text-base md:text-sm"
            />
          </label>
          <nav aria-label="FAQ categories" className="mt-6 flex flex-wrap gap-2 lg:flex-col lg:items-start lg:gap-1">
            {(["all", ...ORDER] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                aria-pressed={category === c}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium transition-colors lg:rounded-md lg:px-3",
                  category === c ? "bg-primary text-primary-foreground" : "bg-card hover:bg-secondary lg:bg-transparent",
                )}
              >
                {c === "all" ? "All questions" : FAQ_CATEGORY_LABEL[c]}
              </button>
            ))}
          </nav>
        </div>
      </aside>

      <div className="lg:col-span-8">
        {groups.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border bg-card p-8 text-center text-muted-foreground">
            No questions match “{query}”. Try another word, or ask us directly below.
          </p>
        ) : (
          <div className="grid gap-12">
            {groups.map((g) => (
              <section key={g.category} aria-labelledby={`cat-${g.category}`}>
                <h2 id={`cat-${g.category}`} className="mb-4 font-display text-[2rem] leading-tight">
                  {FAQ_CATEGORY_LABEL[g.category]}
                </h2>
                <FaqAccordion faqs={g.items} />
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
