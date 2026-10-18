import { WhatsAppIcon } from "./icons";
import { cn } from "@/lib/utils";

/** Floating WhatsApp button on every public page (PRD §10). */
export function WhatsAppFloat({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      data-wa-float
      className={cn(
        "fixed right-5 z-40 grid size-14 place-items-center rounded-full bg-success text-background shadow-soft transition-transform duration-300 hover:scale-105 md:bottom-8 md:right-8",
        // Pages with a mobile CTA bar already carry a WhatsApp button there.
        "bottom-5 max-lg:[body:has([data-mobile-cta])_&]:hidden",
      )}
    >
      <WhatsAppIcon className="size-6" />
    </a>
  );
}
