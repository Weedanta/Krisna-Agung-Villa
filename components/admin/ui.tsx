import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

/** Short fade + lift for admin list items. Reduced motion is handled globally in globals.css. */
export const riseClass = "animate-rise [animation-duration:700ms]";

/** Staggered delay for the nth item, capped so long lists don't wait. */
export function riseDelay(index: number, step = 45): CSSProperties {
  return { animationDelay: `${Math.min(index, 10) * step}ms` };
}

export function AdminPageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <header className={cn("flex flex-col gap-5 md:flex-row md:items-end md:justify-between", riseClass)}>
      <div className="min-w-0">
        <h1 className="text-[2.25rem] leading-[1.02] font-light tracking-[-0.04em] md:text-[2.875rem]">{title}</h1>
        {description && <p className="mt-3 max-w-2xl text-[0.9375rem] leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function FormField({
  label,
  htmlFor,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("grid content-start gap-2", className)}>
      <Label htmlFor={htmlFor} className="text-[0.8125rem] leading-snug font-medium text-foreground">
        {label}
      </Label>
      {children}
      {hint && !error && <p className="text-label">{hint}</p>}
      {error && <p className="text-[0.8125rem] text-destructive">{error}</p>}
    </div>
  );
}

export const inputClass =
  "h-11 w-full rounded-md border border-input bg-card px-3.5 text-[0.9375rem] outline-none transition-colors placeholder:text-muted-foreground/70 hover:border-foreground/25 focus-visible:border-foreground focus-visible:ring-3 focus-visible:ring-accent/15 aria-invalid:border-destructive md:text-sm";

export const textareaClass =
  "field-sizing-fixed overflow-y-auto resize-y rounded-md border-input bg-card px-3.5 py-3 text-[0.9375rem] leading-relaxed transition-colors hover:border-foreground/25 focus-visible:border-foreground focus-visible:ring-3 focus-visible:ring-accent/15 md:text-sm";

export function NativeSelect({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <select className={cn(inputClass, "pr-8", className)} {...props}>
      {children}
    </select>
  );
}

export function Panel({ title, description, children, className }: { title?: string; description?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-xl border border-border bg-card p-5 md:p-7", className)}>
      {(title || description) && (
        <div className="mb-6">
          {title && <h2 className="text-[1.0625rem] font-medium tracking-[-0.015em]">{title}</h2>}
          {description && <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-muted-foreground">{description}</p>}
        </div>
      )}
      {children}
    </section>
  );
}

/** Quiet notice for demo mode and similar caveats. */
export function Notice({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex gap-3 rounded-lg border border-warning/30 bg-warning/[0.06] px-4 py-3 text-sm leading-relaxed", className)}>
      <span aria-hidden="true" className="mt-[0.45rem] size-1.5 shrink-0 rounded-full bg-warning" />
      <div>{children}</div>
    </div>
  );
}

type Tone = "neutral" | "success" | "warning" | "danger" | "primary";

export function StatusPill({ children, tone = "neutral" }: { children: ReactNode; tone?: Tone }) {
  const tones: Record<Tone, string> = {
    neutral: "border-border text-muted-foreground",
    success: "border-success/25 text-success",
    warning: "border-warning/30 text-warning",
    danger: "border-destructive/25 text-destructive",
    primary: "border-foreground/15 bg-foreground/[0.04] text-foreground",
  };
  const dots: Record<Tone, string> = {
    neutral: "bg-muted-foreground/50",
    success: "bg-success",
    warning: "bg-warning",
    danger: "bg-destructive",
    primary: "bg-accent",
  };
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap", tones[tone])}>
      <span aria-hidden="true" className={cn("size-1.5 rounded-full", dots[tone])} />
      {children}
    </span>
  );
}
