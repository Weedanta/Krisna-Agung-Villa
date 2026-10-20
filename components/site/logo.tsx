import Link from "next/link";
import { cn } from "@/lib/utils";

/** Plain wordmark. Replace with the client's logo file when it exists (PRD OQ4). */
export function Logo({ tone = "dark", className }: { tone?: "dark" | "light"; className?: string }) {
  return (
    <Link
      href="/"
      aria-label="Villa Krisna Agung, home"
      className={cn(
        "inline-flex items-baseline gap-1.5 text-[1.0625rem] leading-none font-medium tracking-[-0.02em] whitespace-nowrap",
        tone === "light" ? "text-background" : "text-foreground",
        className,
      )}
    >
      Krisna Agung
      <span className={cn("text-[0.8125rem] font-normal", tone === "light" ? "text-background/60" : "text-muted-foreground")}>villas</span>
    </Link>
  );
}
