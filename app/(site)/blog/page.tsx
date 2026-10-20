import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRightIcon } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/motion";
import { getPosts } from "@/lib/data";
import { formatDate } from "@/lib/labels";

export const metadata: Metadata = {
  title: "Journal: Guides to Buying and Living in North Bali",
  description: "Plain-English guides on ownership, costs and life in Lovina and North Bali.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage() {
  const posts = await getPosts();
  const [lead, ...rest] = posts;

  return (
    <>
      <PageHero
        title="Notes on buying and living in North Bali"
        intro="Ownership, costs and everyday life on the north coast, written by the people who answer these questions every day."
      />

      <section className="pb-24 md:pb-32">
        <div className="container-page">
          {lead && (
            <Reveal>
              <Link href={`/blog/${lead.slug}`} className="group grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-8">
                <div className="relative aspect-[4/3] overflow-hidden rounded-3xl sm:aspect-[16/10] lg:col-span-8">
                  <Image
                    src={lead.coverUrl}
                    alt=""
                    fill
                    priority
                    sizes="(min-width: 1024px) 60vw, 100vw"
                    className="object-cover transition-transform duration-700 ease-(--ease-expo) group-hover:scale-[1.04]"
                  />
                </div>
                <div className="lg:col-span-4 lg:pb-2">
                  <h2 className="text-h2 text-balance transition-colors duration-300 group-hover:text-accent">{lead.title}</h2>
                  <p className="mt-5 text-body text-muted-foreground">{lead.excerpt}</p>
                  <p className="mt-8 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                    <span className="text-foreground">{lead.category}</span>
                    <span>{lead.readingMinutes} min read</span>
                    <time dateTime={lead.publishedAt}>{formatDate(lead.publishedAt)}</time>
                  </p>
                </div>
              </Link>
            </Reveal>
          )}

          {rest.length > 0 && (
            <div className="mt-24 md:mt-32">
              <h2 className="text-h3">More from the journal</h2>
              <Reveal as="ul" stagger={0.1} y={24} className="mt-8 border-t border-border">
                {rest.map((p) => (
                  <li key={p.id} className="border-b border-border">
                    <Link href={`/blog/${p.slug}`} className="group grid gap-6 py-8 sm:grid-cols-12 sm:items-center sm:gap-8 md:py-10">
                      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl sm:col-span-4 lg:col-span-3">
                        <Image
                          src={p.coverUrl}
                          alt=""
                          fill
                          sizes="(min-width: 1024px) 22vw, (min-width: 640px) 33vw, 100vw"
                          className="object-cover transition-transform duration-700 ease-(--ease-expo) group-hover:scale-[1.04]"
                        />
                      </div>
                      <div className="sm:col-span-8 lg:col-span-5">
                        <h3 className="text-[clamp(1.5rem,1.2rem+1.1vw,2.25rem)] leading-[1.1] font-light tracking-[-0.03em] text-balance transition-colors duration-300 group-hover:text-accent">
                          {p.title}
                        </h3>
                        <p className="mt-3 flex flex-wrap gap-x-4 text-sm text-muted-foreground">
                          <span className="text-foreground">{p.category}</span>
                          <span>{p.readingMinutes} min read</span>
                          <time dateTime={p.publishedAt}>{formatDate(p.publishedAt)}</time>
                        </p>
                      </div>
                      <p className="text-body text-muted-foreground sm:col-span-8 sm:col-start-5 lg:col-span-3 lg:col-start-9">{p.excerpt}</p>
                      <span
                        aria-hidden="true"
                        className="hidden size-11 place-items-center justify-self-end rounded-full border border-border transition-[background-color,color,border-color,rotate] duration-500 ease-(--ease-expo) group-hover:rotate-45 group-hover:border-foreground group-hover:bg-foreground group-hover:text-background lg:col-span-1 lg:grid"
                      >
                        <ArrowUpRightIcon className="size-4" />
                      </span>
                    </Link>
                  </li>
                ))}
              </Reveal>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
