import { Fragment } from "react";

/**
 * Minimal renderer for admin-written long text: blank lines separate paragraphs, "## " starts
 * a heading. Kept deliberately plain so content stays safe without an HTML sanitiser.
 */
export function Prose({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className="max-w-[68ch] space-y-5 text-body text-muted-foreground">
      {blocks.map((block, i) => (
        <Fragment key={i}>
          {block.startsWith("## ") ? (
            <h2 className="pt-6 font-display text-[2rem] leading-tight text-foreground">{block.slice(3)}</h2>
          ) : (
            <p>{block}</p>
          )}
        </Fragment>
      ))}
    </div>
  );
}
