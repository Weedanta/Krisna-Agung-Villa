// Seed content used when Supabase is not configured (and as the source for supabase/seed.sql).
// Content and photography follow the LOVINA SKY Villas & Residence brochure (16 November 2026).
// Only what the brochure states is published here; anything it does not cover is left empty.
import type { Area, Faq, Inquiry, NearbyPlace, Post, Property, PropertyImage, SiteSettings, Testimonial } from "./types";

/** Brochure photography, exported to /public/images/lovina-sky. */
export const IMAGES = {
  entranceSunset: "entrance-sunset",
  entranceGate: "entrance-gate",
  masterPlan: "master-plan",
  exploreBaliMap: "explore-bali-map",
  arunaRiceFields: "aruna-villa-rice-fields",
  arunaPool: "aruna-villa-pool",
  arunaStreet: "aruna-villa-street",
  alturaStreet: "altura-a-street",
  alturaLivingPool: "altura-a-living-pool",
  alturaBedroom: "altura-a-bedroom",
  alturaBathroom: "altura-a-bathroom",
  alturaRooftop: "altura-a-rooftop",
  alturaPlanGround: "altura-a-floor-plan-ground",
  alturaPlanRooftop: "altura-a-floor-plan-rooftop",
  ravishaCluster: "ravisha-cluster",
  ravishaPool: "ravisha-pool",
  ravishaLivingKitchen: "ravisha-living-kitchen",
  ravishaBedroom: "ravisha-bedroom",
  ravishaRooftopLounge: "ravisha-rooftop-lounge",
  ravishaPlan: "ravisha-floor-plan",
  management: "villa-management",
  ownershipRental: "ownership-rental",
  whyNorthBali: "why-north-bali",
  buildingMaterials: "building-materials",
  estateSecurity: "estate-security",
  purchaseProcess: "purchase-process",
  developer: "developer",
  commitment: "commitment",
} as const;

export type ImageKey = keyof typeof IMAGES;

export const image = (key: ImageKey) => `/images/lovina-sky/${IMAGES[key]}.jpg`;

function gallery(slug: string, items: [ImageKey, string][]): PropertyImage[] {
  return items.map(([key, alt], i) => ({
    id: `${slug}-img-${i}`,
    url: image(key),
    alt,
    sortOrder: i,
    isCover: i === 0,
    takenAt: null,
  }));
}

export const seedSettings: SiteSettings = {
  companyName: "Lovina Sky Villas & Residence",
  tagline: "Your home. Your holiday. Your investment.",
  nib: "",
  foundedYear: 2009,
  whatsapp: "6281226621965",
  email: "info@lovinasky.com",
  address: "Singaraja–Seririt Main Road, Lovina, Buleleng, Bali. Directly opposite Ikan Bakar Tanjung Alam.",
  serviceHours: "",
  responsePromise: "",
  fxRates: { EUR: 0.0000565, USD: 0.0000615, AUD: 0.0000935, updatedAt: "2026-10-12" },
  socials: {},
  hero: {
    headline: "Your home. Your holiday.",
    emphasis: "Your investment.",
    subheadline: "Tropical living, holiday comfort and property ownership opportunities in Lovina, North Bali.",
    imageUrl: image("entranceSunset"),
  },
};

export const seedAreas: Area[] = [
  {
    id: "lovina",
    slug: "lovina",
    name: "Lovina",
    description:
      "On the main Singaraja–Seririt corridor, directly opposite Grilled Fish Tanjung Alam, with beach access across the main road.",
    coverUrl: image("masterPlan"),
    toAirportMinutes: null,
    toBeachMinutes: null,
    sortOrder: 0,
  },
];

/** "Destinations Near Lovina Sky" (brochure p. 6). Travel times are by car unless stated. */
export const NEARBY: NearbyPlace[] = [
  { place: "Beach opposite Tanjung Alam", kind: "beach", minutes: 2, detail: "Coastal atmosphere and sea views", distance: "0.1–0.2 km", travel: "≈2 min on foot" },
  { place: "Pepito Market Lovina", kind: "market", minutes: 5, detail: "Daily essentials", distance: "≈800 m", travel: "≈3–5 min on foot" },
  { place: "Spice Beach Club / Spice Dive", kind: "restaurant", minutes: 5, detail: "Dining, sunsets and diving", distance: "≈800 m", travel: "≈3–5 min on foot" },
  { place: "Central Lovina", kind: "town", minutes: 7, detail: "Beach, dining and dolphin tours", distance: "≈1 km", travel: "≈5–7 min on foot" },
  { place: "Krisna Oleh-Oleh Temukus", kind: "other", minutes: 5, detail: "Balinese gifts and products", distance: "≈2 km", travel: "≈5 min by car" },
  { place: "Krisna Funtasticland", kind: "other", minutes: 15, detail: "Family recreation", distance: "≈3.5 km", travel: "≈15 min" },
  { place: "Krisna Watersports", kind: "other", minutes: 12, detail: "Water sports", distance: "3–4 km", travel: "7–12 min" },
  { place: "Singsing Waterfall", kind: "other", minutes: 15, detail: "Hillside nature experience", distance: "≈3–5 km", travel: "≈10–15 min" },
];

/** "Exploring Bali from Lovina" (brochure p. 7). */
export const EXPLORE_BALI: NearbyPlace[] = [
  { place: "Brahmavihara-Arama", kind: "other", minutes: 25, detail: "Spiritual heritage and views", distance: "9–11 km", travel: "20–25 min" },
  { place: "Banjar Hot Springs", kind: "other", minutes: 30, detail: "Relaxation", distance: "10–12 km", travel: "20–30 min" },
  { place: "Banyumala Waterfall", kind: "other", minutes: 70, detail: "Waterfalls and natural pools", distance: "25–35 km", travel: "45–70 min" },
  { place: "Ulun Danu Beratan", kind: "other", minutes: 90, detail: "Temple and Lake Beratan", distance: "35–45 km", travel: "60–90 min" },
  { place: "Pemuteran", kind: "beach", minutes: 90, detail: "Beach and snorkelling", distance: "45–55 km", travel: "60–90 min" },
  { place: "Kintamani", kind: "other", minutes: 150, detail: "Mount Batur and Lake Batur", distance: "65–80 km", travel: "100–150 min" },
  { place: "Ubud", kind: "town", minutes: 210, detail: "Arts, culture and dining", distance: "75–90 km", travel: "150–210 min" },
  { place: "I Gusti Ngurah Rai Airport", kind: "airport", minutes: 270, detail: "Domestic and international flights", distance: "95–115 km", travel: "180–270 min" },
];

const now = "2026-11-16T08:00:00+08:00";
const ADDRESS = "Singaraja–Seririt Main Road, Lovina";
const SALES_NOTE = "Floor plans, specifications, the price list and the payment schedule are available from our sales team on request.";

type ClusterInput = Pick<Property, "id" | "slug" | "title" | "summary" | "description" | "sortOrder" | "publishedAt" | "images"> & Partial<Property>;

/** Fields every Lovina Sky cluster shares: off-plan villas for sale, price on request. */
const cluster = (p: ClusterInput): Property => ({
  propertyType: "villa",
  listingType: "sale",
  status: "published",
  isFeatured: true,
  priceIdr: null,
  pricePeriod: "total",
  isNegotiable: false,
  bedrooms: null,
  bathrooms: null,
  buildingSizeM2: null,
  landSizeM2: null,
  yearBuilt: null,
  furnishing: null,
  amenities: [],
  videoUrl: null,
  ownership: null,
  leaseYearsLeft: null,
  leaseExtendable: null,
  foreignEligibility: null,
  legalDocs: [],
  areaId: "lovina",
  address: ADDRESS,
  lat: null,
  lng: null,
  showExactLocation: false,
  nearby: NEARBY,
  extraCosts: [],
  rentalNightlyIdr: null,
  rentalOccupancyPct: null,
  rentalSourceNote: null,
  availableFrom: null,
  minimumStay: null,
  included: [],
  seoTitle: null,
  seoDescription: null,
  createdAt: now,
  updatedAt: now,
  ...p,
});

export const seedProperties: Property[] = [
  cluster({
    id: "p-altura-a",
    slug: "altura-a-rice-field-sky-view-villa",
    title: "Altura A, compact rice-field and sky-view villas",
    summary: "Two bedrooms, a private pool and a rooftop lounge with a mini bar, on 115 m² of land facing the rice fields and hills.",
    description: `Set on 115 m² of land, each villa offers 80 m² of thoughtfully designed living space, featuring two bedrooms, a welcoming living room and kitchen, and a private pool. Above it all, your rooftop retreat with a mini bar invites you to unwind beneath the open sky, sip your favourite drink, and watch the landscape glow at sunset.

Relax in your living room and kitchen overlooking green rice fields and distant hills. Enjoy your private pool and the soothing sound of water cascading down its textured wall.

Wake up to lush rice fields just beyond your window and green hills on the horizon: an intimate tropical retreat, where restful nights meet beautiful mornings. The bathroom pairs warm wood, beige tiles and clear glass for a calming retreat.

Your private rooftop escape: unwind in a hanging chair, sip at the mini bar, and savour beautiful sunset views.

Thoughtfully arranged on 115 m² of land, the villa offers 80 m² of living space with two bedrooms, two bathrooms, a living and kitchen area, private pool, carport, and rooftop lounge with a mini bar. ${SALES_NOTE}`,
    sortOrder: 0,
    publishedAt: "2026-11-16T08:05:00+08:00",
    bedrooms: 2,
    bathrooms: 2,
    buildingSizeM2: 80,
    landSizeM2: 115,
    plannedUnits: 7,
    amenities: ["private_pool", "rooftop_lounge", "mini_bar", "rice_field_view", "hill_view", "kitchen", "carport"],
    seoTitle: "Altura A Villas at Lovina Sky, North Bali",
    seoDescription: "Two-bedroom villas with a private pool and rooftop lounge, 80 m² on 115 m² of land, overlooking rice fields and hills in Lovina.",
    images: gallery("altura-a", [
      ["alturaStreet", "Altura A villas along the estate road, facing the rice fields"],
      ["alturaLivingPool", "Living room and kitchen opening onto the private pool and its cascading water wall"],
      ["alturaBedroom", "Bedroom with a window onto the rice fields and green hills"],
      ["alturaRooftop", "Rooftop lounge with a hanging chair and mini bar at sunset"],
      ["alturaBathroom", "Bathroom in warm wood, beige tiles and clear glass"],
      ["alturaPlanGround", "Altura A ground-floor plan"],
      ["alturaPlanRooftop", "Altura A rooftop plan"],
    ]),
  }),
  cluster({
    id: "p-altura-b",
    slug: "altura-b-spacious-tropical-villa",
    title: "Altura B, spacious tropical villas",
    summary: "Spacious tropical villas with rice-field and hill views: 100 m² of building on 125 m² of land.",
    description: `Altura B brings spacious tropical villas with rice-field and hill views to Lovina Sky. Each villa has 100 m² of building on 125 m² of land, with 19 units planned in the cluster.

${SALES_NOTE}`,
    sortOrder: 1,
    publishedAt: "2026-11-16T08:04:00+08:00",
    buildingSizeM2: 100,
    landSizeM2: 125,
    plannedUnits: 19,
    amenities: ["rice_field_view", "hill_view"],
    images: gallery("altura-b", [
      ["masterPlan", "Lovina Sky master plan, a planned 2.51-hectare estate in Lovina"],
      ["entranceGate", "Lovina Sky main entrance with single-gate access"],
      ["entranceSunset", "The landscaped entrance of Lovina Sky at sunset"],
    ]),
  }),
  cluster({
    id: "p-ravisha",
    slug: "ravisha-rice-field-sky-view-villa",
    title: "Ravisha, rice-field and sky-view villas",
    summary: "A two-storey, two-bedroom villa on 150 m² with a private pool, sun deck and a rooftop lounge that catches the sunrise.",
    description: `Set on a 150 m² private plot, each villa offers 120 m² of thoughtfully designed living space, featuring two comfortable bedrooms, an inviting open-plan living room and kitchen, and a private swimming pool. Above, an exclusive rooftop retreat with a minibar invites you to relax beneath the open sky, sip your favourite drink, and welcome the day as the first golden light of sunrise gently illuminates the rice fields, distant hills and surrounding landscape.

Ground floor: master bedroom, en-suite bathroom, sunken living area, kitchen and dining area, private pool, sun deck, garden, barbecue area and carport.

Upper floor: second bedroom with a private terrace, bathroom, foyer, and rooftop lounge for relaxed tropical living.

${SALES_NOTE}`,
    sortOrder: 2,
    publishedAt: "2026-11-16T08:03:00+08:00",
    bedrooms: 2,
    bathrooms: 2,
    buildingSizeM2: 120,
    landSizeM2: 150,
    plannedUnits: 12,
    amenities: [
      "private_pool",
      "sunken_living",
      "kitchen",
      "sun_deck",
      "garden",
      "bbq_area",
      "carport",
      "private_terrace",
      "rooftop_lounge",
      "mini_bar",
      "sunrise_view",
      "rice_field_view",
    ],
    seoTitle: "Ravisha Villas at Lovina Sky, North Bali",
    seoDescription: "Two-storey, two-bedroom villas with a private pool and sunrise rooftop lounge, 120 m² on 150 m² of land in Lovina.",
    images: gallery("ravisha", [
      ["ravishaCluster", "Ravisha villas in a row above the rice fields at sunrise"],
      ["ravishaPool", "Private pool and sun deck beside the open living area"],
      ["ravishaLivingKitchen", "Sunken living area, kitchen and dining with views to the hills"],
      ["ravishaRooftopLounge", "Rooftop lounge overlooking the rice fields"],
      ["ravishaBedroom", "Master bedroom opening to the garden and the hills"],
      ["ravishaPlan", "Ravisha ground-floor and upper-floor plans"],
    ]),
  }),
  cluster({
    id: "p-vespera",
    slug: "vespera-sunset-panoramic-villa",
    title: "Vespera, sunset panoramic villas",
    summary: "Customisable three-bedroom villas with panoramic sunset views, each on 300 m² of land.",
    description: `Vespera is a collection of customisable three-bedroom villas with panoramic sunset views, each on 300 m² of land. The building size is subject to design, with 9 units planned in the cluster.

${SALES_NOTE}`,
    sortOrder: 3,
    publishedAt: "2026-11-16T08:02:00+08:00",
    bedrooms: 3,
    landSizeM2: 300,
    buildingSizeNote: "Subject to design",
    plannedUnits: 9,
    amenities: ["sunset_view", "customisable_design"],
    images: gallery("vespera", [
      ["masterPlan", "Lovina Sky master plan, a planned 2.51-hectare estate in Lovina"],
      ["entranceSunset", "The landscaped entrance of Lovina Sky at sunset"],
      ["entranceGate", "Lovina Sky main entrance with single-gate access"],
    ]),
  }),
  cluster({
    id: "p-aruna",
    slug: "aruna-customisable-estate-villa",
    title: "Aruna, customisable estate villas",
    summary: "Three-bedroom modern tropical villas on land from 200 m², with the building size tailored to your vision.",
    description: `Aruna presents customisable modern tropical villas designed around your lifestyle. Expansive glass façades, warm natural materials, private pools and seamless indoor–outdoor living embrace Lovina's tranquil landscapes.

Set on land from 200 m², each residence offers the freedom to create a distinctive home, holiday retreat or enduring investment, guided by our philosophy of living in harmony and building lasting value.

Land options from 200 m² and 300 m², with larger plots available. Modern tropical architecture, suitable as a residence, family villa or holiday home, in a limited planned release of 28 units.

${SALES_NOTE}`,
    sortOrder: 4,
    publishedAt: "2026-11-16T08:01:00+08:00",
    bedrooms: 3,
    landSizeM2: 200,
    landSizeFrom: true,
    buildingSizeNote: "Tailored to your vision",
    plannedUnits: 28,
    amenities: ["private_pool", "customisable_design", "glass_facade", "indoor_outdoor_living", "modern_tropical"],
    seoTitle: "Aruna Customisable Villas at Lovina Sky, North Bali",
    seoDescription: "Customisable three-bedroom modern tropical villas on land from 200 m² at Lovina Sky, Lovina. Limited release of 28 units.",
    images: gallery("aruna", [
      ["arunaPool", "Aruna villa with a glass façade and private pool"],
      ["arunaStreet", "Aruna villa from the estate road"],
      ["arunaRiceFields", "Aruna villa among the rice fields at golden hour"],
    ]),
  }),
];

/** "Character" column of The Cluster Collection table (brochure p. 13), keyed by property id. */
export const CLUSTER_CHARACTER: Record<string, string> = {
  "p-altura-a": "Compact holiday villas, rice-field and hill view",
  "p-altura-b": "Spacious tropical villas, rice-field and hill view",
  "p-ravisha": "Sunrise and rice-field views",
  "p-vespera": "3-bedroom customisable sunset panoramic villas",
  "p-aruna": "3-bedroom customisable luxury residences",
};

// The brochure has no FAQ, testimonials or articles, so none are published.
export const seedFaqs: Faq[] = [];
export const seedPosts: Post[] = [];
export const seedTestimonials: Testimonial[] = [];

// Demo inbox for the admin panel without Supabase (not shown on the public site).
export const seedInquiries: Inquiry[] = [
  {
    id: "i-1",
    propertyId: "p-altura-a",
    intent: "viewing",
    name: "Anna Müller",
    email: "anna@example.com",
    phone: "+49 151 0000 0000",
    country: "Germany",
    message: "We will be in Bali in December and would like to visit the site and see the Altura A plots.",
    budgetRange: null,
    purchaseTimeline: "<3m",
    preferredDate: "2026-12-04",
    viewingMode: "onsite",
    visitorTimezone: "Europe/Berlin",
    source: "property_page",
    status: "new",
    consent: true,
    createdAt: "2026-11-16T21:14:00+08:00",
  },
  {
    id: "i-2",
    propertyId: "p-ravisha",
    intent: "legal_docs",
    name: "James Carter",
    email: "james@example.com",
    phone: null,
    country: "Australia",
    message: "Could you send the Ravisha floor plans, specifications and the price list?",
    budgetRange: null,
    purchaseTimeline: "3-6m",
    preferredDate: null,
    viewingMode: null,
    visitorTimezone: "Australia/Perth",
    source: "ask_chip",
    status: "contacted",
    consent: true,
    createdAt: "2026-11-16T10:02:00+08:00",
  },
  {
    id: "i-3",
    propertyId: "p-aruna",
    intent: "general",
    name: "Budi Santoso",
    email: "budi@example.com",
    phone: "0812 0000 0000",
    country: "Indonesia",
    message: "Saya tertarik dengan Aruna di lahan 300 m². Apakah bisa minta jadwal pembayaran?",
    budgetRange: null,
    purchaseTimeline: "<3m",
    preferredDate: null,
    viewingMode: null,
    visitorTimezone: "Asia/Makassar",
    source: "contact_page",
    status: "new",
    consent: true,
    createdAt: "2026-11-15T09:30:00+08:00",
  },
];
