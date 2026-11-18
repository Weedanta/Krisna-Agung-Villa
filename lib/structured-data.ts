// schema.org JSON-LD for search engines and AI assistants. Only facts from the brochure.
import type { Property, SiteSettings } from "./types";
import { absoluteUrl, SITE_URL } from "./site";
import { DEFAULT_DESCRIPTION, DEVELOPER, SITE_NAME } from "./seo";

const ids = {
  developer: `${SITE_URL}/#developer`,
  agent: `${SITE_URL}/#sales`,
  website: `${SITE_URL}/#website`,
  estate: `${SITE_URL}/#estate`,
};

const address = {
  "@type": "PostalAddress",
  streetAddress: "Singaraja–Seririt Main Road (opposite Ikan Bakar Tanjung Alam)",
  addressLocality: "Lovina",
  addressRegion: "Bali",
  addressCountry: "ID",
};

/** Site-wide graph: the developer, the Lovina Sky sales office and the website. */
export function siteGraph(settings: SiteSettings) {
  const phone = `+${settings.whatsapp}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ids.developer,
        name: DEVELOPER,
        foundingDate: String(settings.foundedYear),
        foundingLocation: "Singaraja, Bali",
        url: SITE_URL,
      },
      {
        "@type": "RealEstateAgent",
        "@id": ids.agent,
        name: SITE_NAME,
        url: SITE_URL,
        logo: absoluteUrl("/icons/icon-512.png"),
        image: absoluteUrl("/opengraph-image.jpg"),
        description: DEFAULT_DESCRIPTION,
        telephone: phone,
        ...(settings.email && { email: settings.email }),
        address,
        areaServed: { "@type": "Place", name: "Lovina, Buleleng, Bali" },
        parentOrganization: { "@id": ids.developer },
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "sales",
          telephone: phone,
          ...(settings.email && { email: settings.email }),
          url: `https://wa.me/${settings.whatsapp}`,
          availableLanguage: ["English", "Indonesian"],
        },
      },
      {
        "@type": "WebSite",
        "@id": ids.website,
        name: SITE_NAME,
        url: SITE_URL,
        inLanguage: "en",
        publisher: { "@id": ids.developer },
      },
    ],
  };
}

/** The estate itself, with each villa cluster as a contained place (home page). */
export function estateJsonLd(clusters: Property[]) {
  return {
    "@context": "https://schema.org",
    "@type": "GatedResidenceCommunity",
    "@id": ids.estate,
    name: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
    url: SITE_URL,
    image: [absoluteUrl("/images/lovina-sky/entrance-sunset.jpg"), absoluteUrl("/images/lovina-sky/master-plan.jpg")],
    address,
    amenityFeature: [
      "Controlled single-gate access",
      "24-hour security and estate management",
      "Integrated vehicle routes and pedestrian paths",
      "Green landscaping",
      "Beach access across the main road",
    ].map((name) => ({ "@type": "LocationFeatureSpecification", name, value: true })),
    containsPlace: clusters.map((c) => ({ "@type": "Residence", name: c.title.split(",")[0], url: absoluteUrl(`/properties/${c.slug}`) })),
    provider: { "@id": ids.agent },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, item: absoluteUrl(item.path) })),
  };
}
