import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeftIcon, ArrowUpRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Prose } from "@/components/site/prose";
import { JsonLd } from "@/components/site/json-ld";
import { ReadingProgress } from "@/components/content/reading-progress";
import { Reveal, ScaleImage, SplitHeading } from "@/components/motion";
import { getPostBySlug, getPosts } from "@/lib/data";
import { formatDate } from "@/lib/labels";
import { absoluteUrl } from "@/lib/site";

export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Article not found", robots: { index: false } };
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: { type: "article", title: post.title, description: post.excerpt, images: [{ url: post.coverUrl }], publishedTime: post.publishedAt },
  };
}

export default function PostPage({ params }: PageProps<"/blog/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="container-page pt-16 pb-24 md:pt-24" aria-hidden="true">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="mt-10 h-14 w-full max-w-3xl" />
          <Skeleton className="mt-4 h-14 w-2/3 max-w-2xl" />
          <Skeleton className="mt-14 aspect-[16/9] w-full rounded-3xl" />
        </div>
      }
    >
      <Post params={params} />
    </Suspense>
  );
}

async function Post({ params }: Pick<PageProps<"/blog/[slug]">, "params">) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();
  const more = (await getPosts()).filter((p) => p.slug !== post.slug).slice(0, 2);

  return (
    <article>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.excerpt,
          image: post.coverUrl,
          datePublished: post.publishedAt,
          url: absoluteUrl(`/blog/${post.slug}`),
          publisher: { "@type": "Organization", name: "Villa Krisna Agung" },
        }}
      />

      <header className="container-page pt-12 md:pt-20">
        <Link href="/blog" className="link-draw inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeftIcon className="size-4" aria-hidden="true" /> All articles
        </Link>
        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-8">
          <SplitHeading as="h1" trigger="load" className="text-h1 text-balance lg:col-span-9">
            {post.title}
          </SplitHeading>
          <p className="max-w-sm animate-rise text-body text-muted-foreground [animation-delay:250ms] lg:col-span-3">{post.excerpt}</p>
        </div>
      </header>

      <div className="container-page mt-12 md:mt-16">
        <ScaleImage fadeOut={false} className="aspect-[4/3] rounded-3xl sm:aspect-[16/9] lg:aspect-[2/1]">
          <Image src={post.coverUrl} alt="" fill priority sizes="(min-width: 1408px) 1328px, 100vw" className="object-cover" />
        </ScaleImage>
      </div>

      <ReadingProgress className="container-page section-y grid gap-10 lg:grid-cols-12 lg:gap-8">
        <aside className="lg:col-span-3">
          <dl className="grid grid-cols-3 gap-4 border-t border-border pt-4 text-sm lg:sticky lg:top-32 lg:grid-cols-1 lg:gap-5">
            <div>
              <dt className="text-label">Topic</dt>
              <dd className="mt-1">{post.category}</dd>
            </div>
            <div>
              <dt className="text-label">Reading time</dt>
              <dd className="mt-1">{post.readingMinutes} minutes</dd>
            </div>
            <div>
              <dt className="text-label">Published</dt>
              <dd className="mt-1">
                <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
              </dd>
            </div>
          </dl>
        </aside>
        <div className="lg:col-span-7 lg:col-start-5">
          <Prose text={post.content} />
        </div>
      </ReadingProgress>

      <aside aria-label="More from the journal" className="border-t border-border bg-card">
        <div className="container-page grid gap-14 py-20 md:py-28 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <SplitHeading as="h2" className="text-h2 text-balance">
              Questions about your own purchase?
            </SplitHeading>
            <p className="mt-5 max-w-sm text-body text-muted-foreground">We&apos;re happy to talk it through, with no obligation.</p>
            <Button asChild size="xl" className="mt-8">
              <Link href="/contact">Talk to us</Link>
            </Button>
          </div>
          {more.length > 0 && (
            <Reveal as="ul" stagger={0.1} className="grid gap-10 sm:grid-cols-2 lg:col-span-7 lg:col-start-6 lg:gap-8">
              {more.map((p) => (
                <li key={p.id}>
                  <Link href={`/blog/${p.slug}`} className="group block">
                    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                      <Image
                        src={p.coverUrl}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 28vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover transition-transform duration-700 ease-(--ease-expo) group-hover:scale-[1.04]"
                      />
                    </div>
                    <h3 className="mt-5 flex items-start justify-between gap-4 text-h3 text-balance transition-colors duration-300 group-hover:text-accent">
                      {p.title}
                      <ArrowUpRightIcon className="mt-1 size-5 shrink-0 transition-transform duration-500 ease-(--ease-expo) group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {p.category}, {p.readingMinutes} min read
                    </p>
                  </Link>
                </li>
              ))}
            </Reveal>
          )}
        </div>
      </aside>
    </article>
  );
}
