import Link from "next/link";
import { cn } from "@/lib/utils";

/** Wordmark after the brochure: LOVINA SKY over "Villas & Residence". */
export function Logo({ tone = "dark", className }: { tone?: "dark" | "light"; className?: string }) {
  return (
    <Link
      href="/"
      aria-label="Lovina Sky Villas & Residence, home"
      className={cn(
        "inline-flex flex-col leading-none whitespace-nowrap",
        tone === "light" ? "text-background" : "text-foreground",
        className,
      )}
    >
      <span className="text-[1.0625rem] font-medium tracking-[0.14em]">LOVINA SKY</span>
      <span className={cn("mt-1 text-[0.625rem] tracking-[0.22em] uppercase", tone === "light" ? "text-background/60" : "text-muted-foreground")}>
        Villas &amp; Residence
      </span>
    </Link>
  );
}
