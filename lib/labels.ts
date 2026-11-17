import type {
  DocStatus,
  FaqCategory,
  Furnishing,
  InquiryIntent,
  InquiryStatus,
  ListingType,
  NearbyKind,
  OwnershipType,
  Property,
  PropertyType,
} from "./types";

export const LISTING_LABEL: Record<ListingType, string> = {
  sale: "For Sale",
  rent: "For Rent",
  leasehold: "Leasehold",
};

export const LISTING_FILTER_LABEL: Record<ListingType, string> = {
  sale: "Buy",
  rent: "Rent",
  leasehold: "Leasehold",
};

export const TYPE_LABEL: Record<PropertyType, string> = { villa: "Villa", land: "Land", house: "House" };

export const OWNERSHIP_LABEL: Record<OwnershipType, string> = {
  freehold_shm: "Freehold (SHM)",
  leasehold: "Leasehold",
  hgb: "Right to Build (HGB)",
  hak_pakai: "Right to Use (Hak Pakai)",
};

export const OWNERSHIP_SHORT: Record<OwnershipType, string> = {
  freehold_shm: "Freehold",
  leasehold: "Leasehold",
  hgb: "HGB",
  hak_pakai: "Hak Pakai",
};

export const OWNERSHIP_EXPLAINER: Record<OwnershipType, string> = {
  freehold_shm:
    "Hak Milik (SHM) is full, permanent ownership. Under Indonesian law it can only be held by Indonesian citizens.",
  leasehold:
    "A long-term lease registered with a notary. You hold the right to use the property for the lease term and can usually extend it.",
  hgb: "Hak Guna Bangunan is a right to build and hold buildings for up to 30 years, renewable. Commonly held by a foreign-owned company (PT PMA).",
  hak_pakai:
    "Hak Pakai is a right to use land. Foreigners with a residence permit (KITAS/KITAP) can hold it for a residential home.",
};

export const DOC_STATUS_LABEL: Record<DocStatus, string> = {
  available: "Available",
  in_progress: "In progress",
  not_applicable: "Not applicable",
  unknown: "Ask us",
};

export const FURNISHING_LABEL: Record<Furnishing, string> = {
  furnished: "Fully furnished",
  semi: "Semi-furnished",
  unfurnished: "Unfurnished",
};

export const NEARBY_LABEL: Record<NearbyKind, string> = {
  beach: "Beach",
  airport: "Airport",
  town: "Town centre",
  hospital: "Hospital",
  market: "Supermarket",
  restaurant: "Restaurants",
  school: "School",
  other: "Nearby",
};

export const FAQ_CATEGORY_LABEL: Record<FaqCategory, string> = {
  ownership_legal: "Ownership & legal",
  costs_tax: "Costs & tax",
  process: "Buying process",
  rental: "Renting",
  after_purchase: "After you buy",
};

export const INTENT_LABEL: Record<InquiryIntent, string> = {
  viewing: "Arrange a site visit",
  legal_docs: "Request plans and documents",
  negotiate: "Request the price list",
  general: "General question",
};

export const STATUS_LABEL: Record<InquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  viewing_scheduled: "Viewing scheduled",
  negotiating: "Negotiating",
  closed: "Closed",
  lost: "Lost",
  spam: "Spam",
};

export const AMENITY_LABEL: Record<string, string> = {
  private_pool: "Private pool",
  ocean_view: "Ocean view",
  mountain_view: "Mountain view",
  rice_field_view: "Rice field view",
  garden: "Tropical garden",
  air_conditioning: "Air conditioning",
  open_living: "Open-air living",
  kitchen: "Full kitchen",
  parking: "Parking",
  staff_quarters: "Staff quarters",
  wifi: "Fibre internet",
  solar: "Solar panels",
  beach_access: "Direct beach access",
  gazebo: "Bale / gazebo",
  laundry: "Laundry room",
  hill_view: "Hill view",
  sunrise_view: "Sunrise view",
  sunset_view: "Panoramic sunset view",
  rooftop_lounge: "Rooftop lounge",
  mini_bar: "Mini bar",
  carport: "Carport",
  sun_deck: "Sun deck",
  bbq_area: "Barbecue area",
  sunken_living: "Sunken living area",
  private_terrace: "Private terrace",
  customisable_design: "Customisable design",
  glass_facade: "Expansive glass façades",
  indoor_outdoor_living: "Indoor–outdoor living",
  modern_tropical: "Modern tropical architecture",
};

export const INCLUDED_LABEL: Record<string, string> = {
  electricity: "Electricity",
  cleaning: "Weekly cleaning",
  wifi: "Internet",
  pool_service: "Pool service",
  garden_service: "Garden service",
  water: "Water",
  security: "Night security",
};

export function amenityLabel(key: string) {
  return AMENITY_LABEL[key] ?? key.replace(/_/g, " ");
}

export function includedLabel(key: string) {
  return INCLUDED_LABEL[key] ?? key.replace(/_/g, " ");
}

export function ownershipBadge(p: Pick<Property, "ownership">): string | null {
  return p.ownership ? OWNERSHIP_SHORT[p.ownership] : null;
}

export function formatArea(m2: number | null): string | null {
  if (m2 === null) return null;
  return `${new Intl.NumberFormat("en-US").format(m2)} m²`;
}

/** Land size as listed: "From 200 m²" when the plot size is a starting size. */
export function formatLand(p: Pick<Property, "landSizeM2" | "landSizeFrom">): string | null {
  const area = formatArea(p.landSizeM2);
  return area && p.landSizeFrom ? `From ${area}` : area;
}

/** Building size, or the note that replaces it ("Subject to design"). */
export function formatBuilding(p: Pick<Property, "buildingSizeM2" | "buildingSizeNote">): string | null {
  return formatArea(p.buildingSizeM2) ?? p.buildingSizeNote ?? null;
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }) {
  return new Intl.DateTimeFormat("en-GB", { ...opts, timeZone: "Asia/Makassar" }).format(new Date(`${iso.slice(0, 10)}T12:00:00+08:00`));
}

export function formatDriveTime(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}
