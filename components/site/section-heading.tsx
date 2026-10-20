import type { ReactNode } from "react";
import { SplitHeading } from "@/components/motion/split-heading";
import { cn } from "@/lib/utils";

/**
 * Section title with an optional short intro and an action on the right. No label above the
 * title: the heading itself carries the meaning.
 */
export function SectionHeading({
  title,
  intro,
  align = "left",
  className,
  action,
  as = "h2",
}: {
  title: ReactNode;
  intro?: ReactNode;
  align?: "left" | "center";
  className?: string;
  action?: ReactNode;
  as?: "h1" | "h2";
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-6",
        align === "center" ? "items-center text-center" : "md:flex-row md:items-end md:justify-between md:gap-12",
        className,
      )}
    >
      <div className={cn(align === "center" ? "max-w-4xl" : "max-w-3xl")}>
        <SplitHeading as={as} className={cn(as === "h1" ? "text-h1" : "text-h2", "text-balance")}>
          {title}
        </SplitHeading>
        {intro && <p className="mt-5 max-w-xl text-lead text-pretty text-muted-foreground">{intro}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
