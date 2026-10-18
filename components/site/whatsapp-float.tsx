import { WhatsAppIcon } from "./icons";
import { cn } from "@/lib/utils";

/** Floating WhatsApp button on every public page (PRD §10). Raised on pages with a mobile CTA bar. */
export function WhatsAppFloat({ href, raised = false }: { href: string; raised?: boolean }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      data-wa-float
      className={cn(
        "fixed right-5 z-40 grid size-14 place-items-center rounded-full bg-success text-background shadow-soft transition-transform duration-300 hover:scale-105 md:bottom-8 md:right-8",
        raised ? "bottom-24" : "bottom-5",
      )}
    >
      <WhatsAppIcon className="size-6" />
    </a>
  );
}
