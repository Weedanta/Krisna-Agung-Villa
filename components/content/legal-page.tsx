import { PageHero } from "@/components/site/page-hero";
import { Prose, proseHeadings } from "@/components/site/prose";

/**
 * Long-read layout for the privacy policy and terms: a section index that stays beside the
 * text on desktop, and the text set in a measured column.
 */
export function LegalPage({ title, updated, text }: { title: string; updated: string; text: string }) {
  const headings = proseHeadings(text);

  return (
    <>
      <PageHero title={title} intro={`Last updated ${updated}.`} />
      <section className="pb-24 md:pb-32">
        <div className="container-page grid gap-12 border-t border-border pt-12 lg:grid-cols-12 lg:gap-8 lg:pt-16">
          {headings.length > 0 && (
            <nav aria-label="Sections" className="lg:col-span-3">
              <div className="lg:sticky lg:top-32">
                <p className="text-label">On this page</p>
                <ul className="mt-4 grid gap-1">
                  {headings.map((h) => (
                    <li key={h.id}>
                      <a href={`#${h.id}`} className="link-draw inline-block py-1.5 text-[0.9375rem] text-foreground/75 hover:text-foreground">
                        {h.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </nav>
          )}
          <div className="lg:col-span-7 lg:col-start-5">
            <Prose text={text} />
          </div>
        </div>
      </section>
    </>
  );
}
