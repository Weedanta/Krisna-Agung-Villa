import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChevronLeftIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Prose } from "@/components/site/prose";
import { JsonLd } from "@/components/site/json-ld";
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
        <div className="container-page py-16" aria-hidden="true">
          <Skeleton className="mx-auto h-12 w-2/3" />
          <Skeleton className="mx-auto mt-10 aspect-[16/9] w-full max-w-5xl" />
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
      <header className="container-page pt-10 text-center md:pt-16">
        <Link href="/blog" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeftIcon className="size-4" /> Journal
        </Link>
        <p className="mt-8 text-eyebrow text-primary">
          {post.category} · {post.readingMinutes} min read · {formatDate(post.publishedAt)}
        </p>
        <h1 className="mx-auto mt-5 max-w-4xl text-h1 text-balance">{post.title}</h1>
        <p className="mx-auto mt-5 max-w-2xl text-body text-muted-foreground">{post.excerpt}</p>
      </header>
      <div className="container-page mt-12">
        <div className="relative mx-auto aspect-[16/9] max-w-5xl overflow-hidden rounded-lg">
          <Image src={post.coverUrl} alt="" fill priority sizes="(min-width: 1024px) 1024px, 100vw" className="object-cover" />
        </div>
      </div>
      <div className="container-page section-y flex justify-center">
        <Prose text={post.content} />
      </div>
      <aside className="border-t border-border bg-card">
        <div className="container-page grid gap-10 py-14 md:grid-cols-12">
          <div className="md:col-span-5">
            <h2 className="font-display text-[2rem] leading-tight">Questions about your own purchase?</h2>
            <p className="mt-3 text-muted-foreground">We&apos;re happy to talk it through — no obligation.</p>
            <Button asChild size="xl" className="mt-6">
              <Link href="/contact">Talk to us</Link>
            </Button>
          </div>
          <ul className="grid gap-6 md:col-span-7 sm:grid-cols-2">
            {more.map((p) => (
              <li key={p.id}>
                <Link href={`/blog/${p.slug}`} className="group block">
                  <p className="text-eyebrow text-primary">{p.category}</p>
                  <p className="mt-2 font-display text-[1.75rem] leading-tight group-hover:text-primary">{p.title}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </article>
  );
}
