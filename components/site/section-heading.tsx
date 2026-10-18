import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Eyebrow({ children, className, tone = "accent" }: { children: ReactNode; className?: string; tone?: "accent" | "light" }) {
  return (
    <p className={cn("text-eyebrow", tone === "light" ? "text-background/85" : "text-primary", className)}>
      {children}
      <span aria-hidden="true" className={cn("mt-3 block h-px w-12", tone === "light" ? "bg-background/60" : "bg-brass")} />
    </p>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
  className,
  action,
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  align?: "left" | "center";
  className?: string;
  action?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-6",
        align === "center" ? "items-center text-center" : "md:flex-row md:items-end md:justify-between",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "flex flex-col items-center")}>
        {eyebrow && <Eyebrow className={align === "center" ? "[&>span]:mx-auto" : undefined}>{eyebrow}</Eyebrow>}
        <h2 className="mt-5 text-h2 text-balance">{title}</h2>
        {intro && <p className="mt-4 text-body text-pretty text-muted-foreground">{intro}</p>}
      </div>
      {action}
    </div>
  );
}
