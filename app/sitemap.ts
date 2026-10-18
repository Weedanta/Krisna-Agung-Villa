import type { MetadataRoute } from "next";
import { getPosts, getPublicProperties } from "@/lib/data";
import { absoluteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [properties, posts] = await Promise.all([getPublicProperties(), getPosts()]);
  const staticPages = ["/", "/properties", "/how-to-buy", "/faq", "/about", "/contact", "/blog", "/privacy", "/terms"];

  return [
    ...staticPages.map((path) => ({
      url: absoluteUrl(path),
      changeFrequency: path === "/" || path === "/properties" ? ("daily" as const) : ("monthly" as const),
      priority: path === "/" ? 1 : path === "/properties" ? 0.9 : 0.6,
    })),
    ...properties
      .filter((p) => p.status === "published")
      .map((p) => ({
        url: absoluteUrl(`/properties/${p.slug}`),
        lastModified: p.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.8,
        images: p.images.slice(0, 5).map((i) => i.url),
      })),
    ...posts.map((p) => ({ url: absoluteUrl(`/blog/${p.slug}`), lastModified: p.publishedAt, changeFrequency: "yearly" as const, priority: 0.5 })),
  ];
}
