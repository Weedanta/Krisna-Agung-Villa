import type { Metadata } from "next";

export const SITE_NAME = "Lovina Sky Villas & Residence";
export const SHORT_NAME = "Lovina Sky";
export const DEVELOPER = "PT Krisna Agung";
export const DEFAULT_DESCRIPTION =
  "Lovina Sky Villas & Residence: a planned 2.51-hectare estate of tropical villas with private pools and rice-field, sunrise and sunset views in Lovina, North Bali. Your home. Your holiday. Your investment.";

export const KEYWORDS = [
  "Lovina Sky",
  "villa Lovina",
  "villa for sale Lovina",
  "villa North Bali",
  "villa Buleleng",
  "Bali villa investment",
  "holiday villa Bali",
  "private pool villa Bali",
  "rice field view villa",
  "villa dijual Lovina",
  "villa Singaraja",
  "PT Krisna Agung",
];

type ShareImage = { url: string; alt: string; width?: number; height?: number };

/** Site-wide share image (app/opengraph-image.jpg). A page's own openGraph replaces the root one, so pages fall back to it explicitly. */
export const DEFAULT_SHARE_IMAGE: ShareImage = {
  url: "/opengraph-image.jpg",
  alt: "Lovina Sky Villas & Residence, tropical villas in Lovina, North Bali",
  width: 1200,
  height: 630,
};

/**
 * Title, description, canonical URL and social-sharing tags for one page. Without `images` the
 * page shares the site-wide image.
 */
export function pageMetadata({
  title,
  description,
  path,
  images = [DEFAULT_SHARE_IMAGE],
}: {
  title: string;
  description: string;
  path: string;
  images?: ShareImage[];
}): Metadata {
  const shareTitle = `${title} | ${SHORT_NAME}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_GB",
      url: path,
      title: shareTitle,
      description,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description,
      images: images.map((i) => ({ url: i.url, alt: i.alt })),
    },
  };
}
