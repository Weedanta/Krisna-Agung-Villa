import type { MetadataRoute } from "next";
import { getPublicProperties } from "@/lib/data";
import { absoluteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const properties = await getPublicProperties();
  const staticPages = ["/", "/properties", "/how-to-buy", "/about", "/contact", "/privacy", "/terms"];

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
  ];
}
