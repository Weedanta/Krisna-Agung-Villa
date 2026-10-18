import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { Faq } from "@/lib/types";
import { cn } from "@/lib/utils";

export function faqAnchor(f: Faq) {
  return `q-${f.id}`;
}

export function FaqAccordion({ faqs, className, defaultOpen }: { faqs: Faq[]; className?: string; defaultOpen?: string }) {
  return (
    <Accordion type="single" collapsible defaultValue={defaultOpen} className={cn("border-t border-border", className)}>
      {faqs.map((f) => (
        <AccordionItem key={f.id} value={f.id} id={faqAnchor(f)} className="scroll-mt-28 border-b border-border">
          <AccordionTrigger className="py-5 text-left text-base font-semibold hover:no-underline md:text-[1.05rem]">
            {f.question}
          </AccordionTrigger>
          <AccordionContent className="pb-6 text-body text-muted-foreground">
            <p className="max-w-[68ch]">{f.answer}</p>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
