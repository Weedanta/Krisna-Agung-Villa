"use client";

import type { ReactNode } from "react";
import { ArrowRightIcon } from "lucide-react";
import type { InquiryIntent } from "@/lib/types";
import { cn } from "@/lib/utils";

export const ASK_EVENT = "vka-ask";
export type AskDetail = { intent: InquiryIntent; message: string };

/** Pre-fills the inquiry form on the page with a question and scrolls to it (PRD §5 principle 2). */
export function ask(detail: AskDetail) {
  window.dispatchEvent(new CustomEvent<AskDetail>(ASK_EVENT, { detail }));
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById("inquire")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}

export function AskButton({
  intent = "general",
  message,
  children,
  className,
}: {
  intent?: InquiryIntent;
  message: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => ask({ intent, message })}
      className={cn(
        "inline-flex items-center gap-1.5 font-medium text-accent underline decoration-accent/35 underline-offset-4 transition-colors hover:decoration-accent",
        className,
      )}
    >
      {children}
    </button>
  );
}

/** Shown in place of an empty answer block: honest about the gap, one click to ask. */
export function AskUs({ topic, message, intent = "general" }: { topic: string; message: string; intent?: InquiryIntent }) {
  return (
    <div className="flex flex-col gap-3 rounded-lg bg-secondary/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <p className="text-sm text-muted-foreground">{topic} isn&apos;t listed yet. We&apos;ll answer you personally.</p>
      <AskButton intent={intent} message={message} className="min-h-11 shrink-0 text-sm">
        Ask us <ArrowRightIcon className="size-4" strokeWidth={1.5} aria-hidden="true" />
      </AskButton>
    </div>
  );
}
