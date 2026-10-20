import { Fragment } from "react";
import { cn } from "@/lib/utils";

/** Stable id for a "## " heading so legal pages can link to their sections. */
export function headingId(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** The "## " headings in a block of admin-written text, in order. */
export function proseHeadings(text: string) {
  return text
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter((b) => b.startsWith("## "))
    .map((b) => ({ id: headingId(b.slice(3)), title: b.slice(3) }));
}

/**
 * Minimal renderer for admin-written long text: blank lines separate paragraphs, "## " starts
 * a heading. Kept deliberately plain so content stays safe without an HTML sanitiser.
 * Long-read typography: a measured column, a larger opening paragraph, quiet headings.
 */
export function Prose({ text, className }: { text: string; className?: string }) {
  const blocks = text
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <div className={cn("max-w-[66ch] text-[1.0625rem] leading-[1.8] text-foreground/80 md:text-[1.125rem]", className)}>
      {blocks.map((block, i) => (
        <Fragment key={i}>
          {block.startsWith("## ") ? (
            <h2
              id={headingId(block.slice(3))}
              className="mt-14 mb-4 scroll-mt-32 text-h3 text-balance text-foreground first:mt-0 md:mt-16"
            >
              {block.slice(3)}
            </h2>
          ) : i === 0 ? (
            <p className="mb-8 text-lead text-pretty text-foreground">{block}</p>
          ) : (
            <p className="mb-6 text-pretty last:mb-0">{block}</p>
          )}
        </Fragment>
      ))}
    </div>
  );
}
