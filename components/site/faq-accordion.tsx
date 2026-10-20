import { Accordion } from "radix-ui";
import type { Faq } from "@/lib/types";
import { cn } from "@/lib/utils";

export function faqAnchor(f: Faq) {
  return `q-${f.id}`;
}

/**
 * Question list with a smooth height animation. Each item keeps an anchor (#q-<id>) so answers
 * can be linked to directly. Pages that list FAQs also emit FAQPage JSON-LD with every answer.
 */
export function FaqAccordion({ faqs, className, defaultOpen }: { faqs: Faq[]; className?: string; defaultOpen?: string }) {
  return (
    <Accordion.Root type="single" collapsible defaultValue={defaultOpen} className={cn("border-t border-border", className)}>
      {faqs.map((f) => (
        <Accordion.Item key={f.id} value={f.id} id={faqAnchor(f)} className="group/item scroll-mt-32 border-b border-border">
          <Accordion.Header>
            <Accordion.Trigger className="group flex w-full items-start justify-between gap-6 py-6 text-left text-[1.0625rem] leading-snug font-normal tracking-[-0.01em] text-foreground transition-colors outline-none hover:text-accent focus-visible:text-accent md:py-7 md:text-[1.1875rem]">
              <span className="max-w-[56ch] text-pretty">{f.question}</span>
              <span
                aria-hidden="true"
                className="relative mt-1 grid size-7 shrink-0 place-items-center rounded-full border border-border transition-colors duration-500 group-hover:border-foreground group-data-[state=open]:border-foreground group-data-[state=open]:bg-foreground"
              >
                <span className="absolute h-px w-3 bg-current transition-colors duration-500 group-data-[state=open]:bg-background" />
                <span className="absolute h-3 w-px bg-current transition-transform duration-500 ease-(--ease-expo) group-data-[state=open]:scale-y-0" />
              </span>
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className="overflow-hidden duration-500 ease-(--ease-expo) data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
            <div className="pr-12 pb-7 transition-opacity duration-500 group-data-[state=closed]/item:opacity-0">
              <p className="max-w-[64ch] text-body text-pretty text-muted-foreground">{f.answer}</p>
            </div>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
