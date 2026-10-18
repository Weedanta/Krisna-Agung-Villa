import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/site/page-hero";
import { getPosts } from "@/lib/data";
import { formatDate } from "@/lib/labels";

export const metadata: Metadata = {
  title: "Journal — Guides to Buying and Living in North Bali",
  description: "Plain-English guides on ownership, costs and life in Lovina and North Bali.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage() {
  const posts = await getPosts();
  const [lead, ...rest] = posts;

  return (
    <>
      <PageHero
        eyebrow="Journal"
        title={
          <>
            Guides for <em className="italic">clear decisions</em>
          </>
        }
        intro="Ownership, costs and everyday life in North Bali, written by the people who answer these questions every day."
      />
      <section className="section-y">
        <div className="container-page">
          {lead && (
            <Link href={`/blog/${lead.slug}`} className="group grid items-center gap-8 md:grid-cols-2 md:gap-12">
              <div className="relative aspect-[4/3] overflow-hidden rounded-lg">
                <Image
                  src={lead.coverUrl}
                  alt=""
                  fill
                  priority
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 ease-(--ease-soft) group-hover:scale-[1.03]"
                />
              </div>
              <div>
                <p className="text-eyebrow text-primary">
                  {lead.category} · {lead.readingMinutes} min read
                </p>
                <h2 className="mt-4 text-h2 text-balance group-hover:text-primary">{lead.title}</h2>
                <p className="mt-4 text-body text-muted-foreground">{lead.excerpt}</p>
                <p className="mt-6 text-sm text-muted-foreground">{formatDate(lead.publishedAt)}</p>
              </div>
            </Link>
          )}

          {rest.length > 0 && (
            <ul className="mt-16 grid gap-10 border-t border-border pt-16 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((p) => (
                <li key={p.id}>
                  <Link href={`/blog/${p.slug}`} className="group block">
                    <div className="relative aspect-[3/2] overflow-hidden rounded-lg">
                      <Image
                        src={p.coverUrl}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover transition-transform duration-700 ease-(--ease-soft) group-hover:scale-[1.03]"
                      />
                    </div>
                    <p className="mt-5 text-eyebrow text-primary">
                      {p.category} · {p.readingMinutes} min
                    </p>
                    <h3 className="mt-3 font-display text-[1.9rem] leading-tight group-hover:text-primary">{p.title}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{p.excerpt}</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
