import type { MetadataRoute } from "next";
import { getPublicProperties } from "@/lib/data";
import { absoluteUrl } from "@/lib/site";

const STATIC_PAGES: { path: string; priority: number; changeFrequency: "weekly" | "monthly" | "yearly"; images?: string[] }[] = [
  { path: "/", priority: 1, changeFrequency: "weekly", images: ["/opengraph-image.jpg", "/images/lovina-sky/master-plan.jpg", "/images/lovina-sky/entrance-gate.jpg"] },
  { path: "/properties", priority: 0.9, changeFrequency: "weekly" },
  { path: "/how-to-buy", priority: 0.7, changeFrequency: "monthly", images: ["/images/lovina-sky/purchase-process.jpg"] },
  { path: "/contact", priority: 0.7, changeFrequency: "monthly" },
  { path: "/about", priority: 0.6, changeFrequency: "monthly", images: ["/images/lovina-sky/developer.jpg"] },
  { path: "/privacy", priority: 0.2, changeFrequency: "yearly" },
  { path: "/terms", priority: 0.2, changeFrequency: "yearly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const properties = await getPublicProperties();
  const latest = properties.reduce((max, p) => (p.updatedAt > max ? p.updatedAt : max), "2026-11-16");

  return [
    ...STATIC_PAGES.map((page) => ({
      url: absoluteUrl(page.path),
      lastModified: latest,
      changeFrequency: page.changeFrequency,
      priority: page.priority,
      ...(page.images ? { images: page.images.map(absoluteUrl) } : {}),
    })),
    ...properties
      .filter((p) => p.status === "published")
      .map((p) => ({
        url: absoluteUrl(`/properties/${p.slug}`),
        lastModified: p.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.8,
        images: p.images.slice(0, 8).map((i) => absoluteUrl(i.url)),
      })),
  ];
}
