// Domain types: mirror the Supabase schema in supabase/migrations (PRD §12).

export type PropertyType = "villa" | "land" | "house";
export type ListingType = "sale" | "rent" | "leasehold";
export type PropertyStatus = "draft" | "published" | "sold" | "archived";
export type OwnershipType = "freehold_shm" | "leasehold" | "hgb" | "hak_pakai";
export type DocStatus = "available" | "in_progress" | "not_applicable" | "unknown";
export type InquiryIntent = "viewing" | "legal_docs" | "negotiate" | "general";
export type InquiryStatus =
  | "new"
  | "contacted"
  | "viewing_scheduled"
  | "negotiating"
  | "closed"
  | "lost"
  | "spam";
export type PricePeriod = "total" | "per_month" | "per_year";
export type Furnishing = "furnished" | "semi" | "unfurnished";
export type NearbyKind = "beach" | "airport" | "town" | "hospital" | "market" | "restaurant" | "school" | "other";

export type LegalDoc = { doc: string; status: DocStatus; note?: string };
export type NearbyPlace = {
  place: string;
  kind: NearbyKind;
  minutes: number;
  /** Optional brochure-style details: what it offers, distance, and a travel-time label that overrides the minutes. */
  detail?: string;
  distance?: string;
  travel?: string;
};
export type ExtraCost = { item: string; estimate: string; note?: string };

export type PropertyImage = {
  id: string;
  url: string;
  alt: string;
  sortOrder: number;
  isCover: boolean;
  takenAt?: string | null; // YYYY-MM-DD
};

export type Faq = {
  id: string;
  propertyId: string | null; // null = global FAQ
  category: FaqCategory;
  question: string;
  answer: string;
  showOnHome: boolean;
  sortOrder: number;
  isPublished: boolean;
};

export type FaqCategory = "ownership_legal" | "costs_tax" | "process" | "rental" | "after_purchase";

export type Area = {
  id: string;
  slug: string;
  name: string;
  description: string;
  coverUrl: string;
  toAirportMinutes: number | null;
  toBeachMinutes: number | null;
  sortOrder: number;
};

export type Property = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string; // paragraphs separated by blank lines
  propertyType: PropertyType;
  listingType: ListingType;
  status: PropertyStatus;
  isFeatured: boolean;
  sortOrder: number;

  priceIdr: number | null;
  pricePeriod: PricePeriod;
  isNegotiable: boolean;

  bedrooms: number | null;
  bathrooms: number | null;
  buildingSizeM2: number | null;
  landSizeM2: number | null;
  /** Land size is a starting size ("from 200 m²"). */
  landSizeFrom?: boolean;
  /** Shown when the building size is not fixed, e.g. "Subject to design". */
  buildingSizeNote?: string | null;
  /** Planned number of units of this villa type. */
  plannedUnits?: number | null;
  yearBuilt: number | null;
  furnishing: Furnishing | null;
  amenities: string[];
  videoUrl: string | null;

  ownership: OwnershipType | null;
  leaseYearsLeft: number | null;
  leaseExtendable: boolean | null;
  foreignEligibility: string | null;

  legalDocs: LegalDoc[];

  areaId: string | null;
  address: string | null;
  lat: number | null;
  lng: number | null;
  showExactLocation: boolean;
  nearby: NearbyPlace[];

  extraCosts: ExtraCost[];

  rentalNightlyIdr: number | null;
  rentalOccupancyPct: number | null;
  rentalSourceNote: string | null;

  availableFrom: string | null; // YYYY-MM-DD
  minimumStay: string | null;
  included: string[];

  seoTitle: string | null;
  seoDescription: string | null;
  publishedAt: string | null; // ISO timestamp
  createdAt: string;
  updatedAt: string;

  images: PropertyImage[];
};

export type Inquiry = {
  id: string;
  propertyId: string | null;
  intent: InquiryIntent;
  name: string;
  email: string;
  phone: string | null;
  country: string | null;
  message: string;
  budgetRange: string | null;
  purchaseTimeline: string | null;
  preferredDate: string | null; // YYYY-MM-DD
  viewingMode: "onsite" | "video" | null;
  visitorTimezone: string | null;
  source: string | null;
  status: InquiryStatus;
  consent: boolean;
  createdAt: string;
};

export type FxRates = { EUR: number; USD: number; AUD: number; updatedAt: string };

export type SiteSettings = {
  companyName: string;
  tagline: string;
  nib: string;
  foundedYear: number;
  whatsapp: string; // E.164 digits without "+", e.g. 6282200000000
  email: string;
  address: string;
  serviceHours: string;
  responsePromise: string;
  fxRates: FxRates;
  socials: { instagram?: string; facebook?: string; youtube?: string };
  hero: { headline: string; emphasis: string; subheadline: string; imageUrl: string };
};

export type Testimonial = {
  id: string;
  quote: string;
  name: string;
  detail: string; // where they are from and what they bought, e.g. "Utrecht. Leasehold in Lovina, 2025"
  photoUrl: string;
  propertyId: string | null;
};

export type Post = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string; // paragraphs separated by blank lines; "## " prefix = heading
  coverUrl: string;
  category: string;
  publishedAt: string; // YYYY-MM-DD
  readingMinutes: number;
};
