import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * A small pill-shaped photo set inside a line of large type, e.g.
 * <h2>Homes by the <InlineImage src=... alt="" /> quiet sea</h2>. Decorative by default.
 */
export function InlineImage({ src, alt = "", className }: { src: string; alt?: string; className?: string }) {
  return (
    <span
      className={cn(
        "relative mx-[0.18em] inline-block h-[0.82em] w-[1.9em] -translate-y-[0.06em] overflow-hidden rounded-full align-middle",
        className,
      )}
    >
      <Image src={src} alt={alt} aria-hidden={alt ? undefined : true} fill sizes="160px" className="object-cover" />
    </span>
  );
}
