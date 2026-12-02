import { storagePublicUrl } from "./env";
import type { Area, Faq, Inquiry, Post, Property, PropertyImage, SiteSettings } from "../types";

/* eslint-disable @typescript-eslint/no-explicit-any -- rows come from PostgREST as loose JSON */

export function mapImage(r: any): PropertyImage {
  return {
    id: r.id,
    url: storagePublicUrl(r.storage_path),
    alt: r.alt ?? "",
    sortOrder: r.sort_order ?? 0,
    isCover: Boolean(r.is_cover),
    takenAt: r.taken_at ?? null,
  };
}

export function mapProperty(r: any): Property {
  const images: PropertyImage[] = (r.property_images ?? []).map(mapImage);
  images.sort((a, b) => Number(b.isCover) - Number(a.isCover) || a.sortOrder - b.sortOrder);
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    summary: r.summary ?? "",
    description: r.description ?? "",
    propertyType: r.property_type,
    listingType: r.listing_type,
    status: r.status,
    isFeatured: Boolean(r.is_featured),
    sortOrder: r.sort_order ?? 0,
    priceIdr: r.price_idr === null ? null : Number(r.price_idr),
    pricePeriod: r.price_period ?? "total",
    isNegotiable: Boolean(r.is_negotiable),
    bedrooms: r.bedrooms,
    bathrooms: r.bathrooms,
    buildingSizeM2: r.building_size_m2 === null ? null : Number(r.building_size_m2),
    landSizeM2: r.land_size_m2 === null ? null : Number(r.land_size_m2),
    landSizeFrom: Boolean(r.land_size_from),
    buildingSizeNote: r.building_size_note ?? null,
    plannedUnits: r.planned_units ?? null,
    character: r.character ?? null,
    yearBuilt: r.year_built,
    furnishing: r.furnishing,
    amenities: r.amenities ?? [],
    videoUrl: r.video_url,
    ownership: r.ownership,
    leaseYearsLeft: r.lease_years_left,
    leaseExtendable: r.lease_extendable,
    foreignEligibility: r.foreign_eligibility,
    legalDocs: r.legal_docs ?? [],
    areaId: r.areas?.slug ?? null,
    address: r.address,
    lat: r.lat,
    lng: r.lng,
    showExactLocation: Boolean(r.show_exact_location),
    nearby: r.nearby ?? [],
    extraCosts: r.extra_costs ?? [],
    rentalNightlyIdr: r.rental_nightly_idr === null ? null : Number(r.rental_nightly_idr),
    rentalOccupancyPct: r.rental_occupancy_pct,
    rentalSourceNote: r.rental_source_note,
    availableFrom: r.available_from,
    minimumStay: r.minimum_stay,
    included: r.included ?? [],
    seoTitle: r.seo_title,
    seoDescription: r.seo_description,
    publishedAt: r.published_at,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    images,
  };
}

export function mapArea(r: any): Area {
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    description: r.description ?? "",
    coverUrl: r.cover_path ? storagePublicUrl(r.cover_path) : "",
    toAirportMinutes: r.to_airport_minutes,
    toBeachMinutes: r.to_beach_minutes,
    sortOrder: r.sort_order ?? 0,
  };
}

export function mapFaq(r: any): Faq {
  return {
    id: r.id,
    propertyId: r.property_id,
    category: r.category,
    question: r.question,
    answer: r.answer,
    showOnHome: Boolean(r.show_on_home),
    sortOrder: r.sort_order ?? 0,
    isPublished: Boolean(r.is_published),
  };
}

export function mapInquiry(r: any): Inquiry {
  return {
    id: r.id,
    propertyId: r.property_id,
    intent: r.intent,
    name: r.name,
    email: r.email,
    phone: r.phone,
    country: r.country,
    message: r.message,
    budgetRange: r.budget_range,
    purchaseTimeline: r.purchase_timeline,
    preferredDate: r.preferred_date,
    viewingMode: r.viewing_mode,
    visitorTimezone: r.visitor_timezone,
    source: r.source,
    status: r.status,
    consent: Boolean(r.consent),
    createdAt: r.created_at,
  };
}

export function mapSettings(r: any, fallback: SiteSettings): SiteSettings {
  if (!r) return fallback;
  return {
    companyName: r.company_name ?? fallback.companyName,
    tagline: r.tagline ?? fallback.tagline,
    nib: r.nib ?? fallback.nib,
    foundedYear: r.founded_year ?? fallback.foundedYear,
    whatsapp: r.whatsapp ?? fallback.whatsapp,
    email: r.email || fallback.email,
    address: r.address ?? fallback.address,
    serviceHours: r.service_hours ?? fallback.serviceHours,
    responsePromise: r.response_promise ?? fallback.responsePromise,
    fxRates: r.fx_rates ?? fallback.fxRates,
    socials: r.socials ?? fallback.socials,
    hero: { ...fallback.hero, ...(r.hero ?? {}) },
  };
}

export function mapPost(r: any): Post {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    excerpt: r.excerpt ?? "",
    content: r.content ?? "",
    coverUrl: r.cover_path ? storagePublicUrl(r.cover_path) : "",
    category: r.category ?? "Guides",
    publishedAt: (r.published_at ?? "").slice(0, 10),
    readingMinutes: r.reading_minutes ?? 5,
  };
}

/** Domain → row, for admin writes. */
export function propertyToRow(p: Property, areaUuid: string | null) {
  return {
    slug: p.slug,
    title: p.title,
    summary: p.summary,
    description: p.description,
    property_type: p.propertyType,
    listing_type: p.listingType,
    status: p.status,
    is_featured: p.isFeatured,
    sort_order: p.sortOrder,
    price_idr: p.priceIdr,
    price_period: p.pricePeriod,
    is_negotiable: p.isNegotiable,
    bedrooms: p.bedrooms,
    bathrooms: p.bathrooms,
    building_size_m2: p.buildingSizeM2,
    land_size_m2: p.landSizeM2,
    land_size_from: p.landSizeFrom ?? false,
    building_size_note: p.buildingSizeNote ?? null,
    planned_units: p.plannedUnits ?? null,
    character: p.character ?? null,
    year_built: p.yearBuilt,
    furnishing: p.furnishing,
    amenities: p.amenities,
    video_url: p.videoUrl,
    ownership: p.ownership,
    lease_years_left: p.leaseYearsLeft,
    lease_extendable: p.leaseExtendable,
    foreign_eligibility: p.foreignEligibility,
    legal_docs: p.legalDocs,
    area_id: areaUuid,
    address: p.address,
    lat: p.lat,
    lng: p.lng,
    show_exact_location: p.showExactLocation,
    nearby: p.nearby,
    extra_costs: p.extraCosts,
    rental_nightly_idr: p.rentalNightlyIdr,
    rental_occupancy_pct: p.rentalOccupancyPct,
    rental_source_note: p.rentalSourceNote,
    available_from: p.availableFrom,
    minimum_stay: p.minimumStay,
    included: p.included,
    seo_title: p.seoTitle,
    seo_description: p.seoDescription,
    published_at: p.publishedAt,
  };
}
