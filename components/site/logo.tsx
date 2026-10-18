import Link from "next/link";
import { cn } from "@/lib/utils";

/** Wordmark: arch motif + serif name. Replace with the client's logo when available (OQ4). */
export function Logo({ tone = "dark", className }: { tone?: "dark" | "light"; className?: string }) {
  return (
    <Link
      href="/"
      className={cn("group inline-flex items-center gap-3", tone === "light" ? "text-background" : "text-foreground", className)}
      aria-label="Villa Krisna Agung — home"
    >
      <svg viewBox="0 0 28 34" className="h-8 w-auto shrink-0 text-brass" aria-hidden="true">
        <path d="M2 33V14a12 12 0 0 1 24 0v19" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M8 33V16a6 6 0 0 1 12 0v17" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.6rem] font-medium tracking-tight">Krisna Agung</span>
        <span className="mt-1 text-[0.6rem] font-semibold tracking-[0.32em] whitespace-nowrap uppercase opacity-75">Villas · North Bali</span>
      </span>
    </Link>
  );
}
