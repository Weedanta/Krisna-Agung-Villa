"use client";

import type { ReactNode } from "react";
import { MessageCircleQuestionIcon } from "lucide-react";
import type { InquiryIntent } from "@/lib/types";
import { cn } from "@/lib/utils";

export const ASK_EVENT = "vka-ask";
export type AskDetail = { intent: InquiryIntent; message: string };

/** Pre-fills the inquiry form on the page with a question and scrolls to it (PRD §5 principle 2). */
export function ask(detail: AskDetail) {
  window.dispatchEvent(new CustomEvent<AskDetail>(ASK_EVENT, { detail }));
  document.getElementById("inquire")?.scrollIntoView({ behavior: "smooth", block: "start" });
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
        "inline-flex items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline",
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
    <div className="flex flex-col gap-3 rounded-lg border border-dashed border-border bg-background p-5 sm:flex-row sm:items-center sm:justify-between">
      <p className="flex items-center gap-3 text-sm text-muted-foreground">
        <MessageCircleQuestionIcon className="size-5 shrink-0 text-accent" strokeWidth={1.5} />
        {topic} isn&apos;t listed yet — we&apos;ll answer personally.
      </p>
      <AskButton intent={intent} message={message} className="shrink-0">
        Ask us →
      </AskButton>
    </div>
  );
}
