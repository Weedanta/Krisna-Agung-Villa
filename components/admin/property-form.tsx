"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { AlertTriangleIcon, ExternalLinkIcon, Loader2Icon, PlusIcon, Trash2Icon } from "lucide-react";
import { saveProperty } from "@/app/admin/actions";
import { completeness, PUBLISH_WARNING_THRESHOLD } from "@/lib/completeness";
import { slugify, uniqueSlug } from "@/lib/slug";
import { AMENITY_LABEL, INCLUDED_LABEL, NEARBY_LABEL, OWNERSHIP_LABEL } from "@/lib/labels";
import type { Area, DocStatus, ExtraCost, LegalDoc, NearbyKind, NearbyPlace, Property } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AdminPageHeader, FormField, inputClass, NativeSelect, Panel } from "./ui";
import { PhotoManager } from "./photo-manager";
import { cn } from "@/lib/utils";

type Row<T> = { [K in keyof T]: T[K] extends number ? number | string : T[K] };

type Values = {
  id?: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  propertyType: Property["propertyType"];
  listingType: Property["listingType"];
  status: Property["status"];
  isFeatured: boolean;
  sortOrder: string;
  priceIdr: string;
  pricePeriod: Property["pricePeriod"];
  isNegotiable: boolean;
  bedrooms: string;
  bathrooms: string;
  buildingSizeM2: string;
  landSizeM2: string;
  yearBuilt: string;
  furnishing: string;
  amenities: string[];
  videoUrl: string;
  ownership: string;
  leaseYearsLeft: string;
  leaseExtendable: string;
  foreignEligibility: string;
  legalDocs: LegalDoc[];
  areaId: string;
  address: string;
  lat: string;
  lng: string;
  showExactLocation: boolean;
  nearby: Row<NearbyPlace>[];
  extraCosts: ExtraCost[];
  rentalNightlyIdr: string;
  rentalOccupancyPct: string;
  rentalSourceNote: string;
  availableFrom: string;
  minimumStay: string;
  included: string[];
  seoTitle: string;
  seoDescription: string;
};

const s = (v: number | string | null | undefined) => (v === null || v === undefined ? "" : String(v));

function initialValues(p: Property | null): Values {
  return {
    id: p?.id,
    title: p?.title ?? "",
    slug: p?.slug ?? "",
    summary: p?.summary ?? "",
    description: p?.description ?? "",
    propertyType: p?.propertyType ?? "villa",
    listingType: p?.listingType ?? "sale",
    status: p?.status ?? "draft",
    isFeatured: p?.isFeatured ?? false,
    sortOrder: s(p?.sortOrder ?? 0),
    priceIdr: s(p?.priceIdr),
    pricePeriod: p?.pricePeriod ?? "total",
    isNegotiable: p?.isNegotiable ?? false,
    bedrooms: s(p?.bedrooms),
    bathrooms: s(p?.bathrooms),
    buildingSizeM2: s(p?.buildingSizeM2),
    landSizeM2: s(p?.landSizeM2),
    yearBuilt: s(p?.yearBuilt),
    furnishing: p?.furnishing ?? "",
    amenities: p?.amenities ?? [],
    videoUrl: p?.videoUrl ?? "",
    ownership: p?.ownership ?? "",
    leaseYearsLeft: s(p?.leaseYearsLeft),
    leaseExtendable: p?.leaseExtendable === null || p?.leaseExtendable === undefined ? "" : String(p.leaseExtendable),
    foreignEligibility: p?.foreignEligibility ?? "",
    legalDocs: p?.legalDocs ?? [],
    areaId: p?.areaId ?? "",
    address: p?.address ?? "",
    lat: s(p?.lat),
    lng: s(p?.lng),
    showExactLocation: p?.showExactLocation ?? false,
    nearby: p?.nearby ?? [],
    extraCosts: p?.extraCosts ?? [],
    rentalNightlyIdr: s(p?.rentalNightlyIdr),
    rentalOccupancyPct: s(p?.rentalOccupancyPct),
    rentalSourceNote: p?.rentalSourceNote ?? "",
    availableFrom: p?.availableFrom ?? "",
    minimumStay: p?.minimumStay ?? "",
    included: p?.included ?? [],
    seoTitle: p?.seoTitle ?? "",
    seoDescription: p?.seoDescription ?? "",
  };
}

export function PropertyForm({
  property,
  areas,
  takenSlugs,
  faqCount,
  demo,
}: {
  property: Property | null;
  areas: Area[];
  takenSlugs: string[];
  faqCount: number;
  demo: boolean;
}) {
  const router = useRouter();
  const [values, setValues] = useState<Values>(() => initialValues(property));
  const [slugTouched, setSlugTouched] = useState(Boolean(property));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();

  const set = <K extends keyof Values>(key: K, value: Values[K]) => setValues((v) => ({ ...v, [key]: value }));

  const score = useMemo(
    () =>
      completeness(
        {
          listingType: values.listingType,
          description: values.description,
          ownership: (values.ownership || null) as Property["ownership"],
          legalDocs: values.legalDocs.filter((d) => d.doc.trim()),
          nearby: values.nearby.filter((n) => n.place.trim()).map((n) => ({ ...n, minutes: Number(n.minutes) || 0 })),
          extraCosts: values.extraCosts.filter((c) => c.item.trim()),
          images: property?.images ?? [],
          availableFrom: values.availableFrom || null,
          minimumStay: values.minimumStay || null,
          included: values.included,
        },
        faqCount,
      ),
    [values, property, faqCount],
  );

  function onTitle(title: string) {
    setValues((v) => ({ ...v, title, slug: slugTouched ? v.slug : uniqueSlug(slugify(title), takenSlugs) }));
  }

  function submit() {
    if (values.status === "published" && score.score < PUBLISH_WARNING_THRESHOLD) {
      toast.warning(`Publishing at ${score.score}% — buyers will see “Ask us” for: ${score.missing.slice(0, 2).join(", ")}.`);
    }
    startTransition(async () => {
      const result = await saveProperty(values);
      if (result.ok) {
        setErrors({});
        toast.success(result.message ?? "Saved");
        if (!property && result.id) router.push(`/admin/properties/${result.id}`);
        else router.refresh();
      } else {
        setErrors(result.fieldErrors ?? {});
        toast.error(result.message);
      }
    });
  }

  const err = (k: string) => errors[k];
  const isRent = values.listingType === "rent";

  return (
    <div className="grid gap-8">
      <AdminPageHeader
        title={property ? "Edit property" : "New property"}
        description={property ? property.title : "Start with the basics — you can save a draft at any time."}
        actions={
          <>
            {property && (property.status === "published" || property.status === "sold") && (
              <Button asChild variant="outline" size="xl" className="h-10">
                <Link href={`/properties/${property.slug}`} target="_blank">
                  <ExternalLinkIcon /> View
                </Link>
              </Button>
            )}
            <Button size="xl" className="h-10" onClick={submit} disabled={pending}>
              {pending && <Loader2Icon className="animate-spin" />} Save
            </Button>
          </>
        }
      />

      {demo && (
        <p className="rounded-lg border border-warning/40 bg-warning/10 px-4 py-3 text-sm">
          Demo mode: you can explore the form, but saving needs Supabase.
        </p>
      )}

      <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
        <Tabs defaultValue="basics" className="min-w-0">
          <TabsList className="h-auto w-full flex-wrap justify-start gap-1 bg-secondary p-1">
            {[
              ["basics", "Basics"],
              ["price", "Price"],
              ["ownership", "Ownership & legal"],
              ["location", "Location"],
              ["costs", "Costs"],
              ["rental", isRent ? "Rental terms" : "Rental potential"],
              ["photos", `Photos${property ? ` (${property.images.length})` : ""}`],
              ["seo", "SEO"],
            ].map(([v, l]) => (
              <TabsTrigger key={v} value={v} className="px-3 py-1.5">
                {l}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="basics" className="mt-6 grid gap-6">
            <Panel>
              <div className="grid gap-5">
                <FormField label="Title" htmlFor="title" error={err("title")}>
                  <Input id="title" value={values.title} onChange={(e) => onTitle(e.target.value)} className={inputClass} aria-invalid={Boolean(err("title"))} />
                </FormField>
                <FormField label="URL" htmlFor="slug" error={err("slug")} hint={`villakrisnaagung.com/properties/${values.slug || "…"}`}>
                  <Input
                    id="slug"
                    value={values.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      set("slug", e.target.value.toLowerCase());
                    }}
                    className={inputClass}
                    aria-invalid={Boolean(err("slug"))}
                  />
                </FormField>
                <FormField label="Summary" htmlFor="summary" hint="One sentence shown under the title and in search results." error={err("summary")}>
                  <Textarea id="summary" rows={2} value={values.summary} onChange={(e) => set("summary", e.target.value)} className="bg-card" />
                </FormField>
                <FormField label="Description" htmlFor="description" hint={`Blank line = new paragraph. ${values.description.trim().split(/\s+/).filter(Boolean).length} words (150+ recommended).`}>
                  <Textarea id="description" rows={10} value={values.description} onChange={(e) => set("description", e.target.value)} className="bg-card" />
                </FormField>
              </div>
            </Panel>
            <Panel title="Listing">
              <div className="grid gap-5 sm:grid-cols-3">
                <FormField label="Type" htmlFor="propertyType">
                  <NativeSelect id="propertyType" value={values.propertyType} onChange={(e) => set("propertyType", e.target.value as Values["propertyType"])}>
                    <option value="villa">Villa</option>
                    <option value="house">House</option>
                    <option value="land">Land</option>
                  </NativeSelect>
                </FormField>
                <FormField label="Offer" htmlFor="listingType">
                  <NativeSelect id="listingType" value={values.listingType} onChange={(e) => set("listingType", e.target.value as Values["listingType"])}>
                    <option value="sale">For sale</option>
                    <option value="leasehold">Leasehold for sale</option>
                    <option value="rent">For rent</option>
                  </NativeSelect>
                </FormField>
                <FormField label="Status" htmlFor="status" error={err("status")}>
                  <NativeSelect id="status" value={values.status} onChange={(e) => set("status", e.target.value as Values["status"])}>
                    <option value="draft">Draft — not public</option>
                    <option value="published">Published</option>
                    <option value="sold">Sold — public with “Sold” label</option>
                    <option value="archived">Archived — hidden</option>
                  </NativeSelect>
                </FormField>
              </div>
              <div className="mt-5 grid gap-5 sm:grid-cols-3">
                <NumberField label="Bedrooms" k="bedrooms" values={values} set={set} err={err} />
                <NumberField label="Bathrooms" k="bathrooms" values={values} set={set} err={err} />
                <NumberField label="Year built" k="yearBuilt" values={values} set={set} err={err} />
                <NumberField label="Building (m²)" k="buildingSizeM2" values={values} set={set} err={err} />
                <NumberField label="Land (m²)" k="landSizeM2" values={values} set={set} err={err} />
                <FormField label="Furnishing" htmlFor="furnishing">
                  <NativeSelect id="furnishing" value={values.furnishing} onChange={(e) => set("furnishing", e.target.value)}>
                    <option value="">—</option>
                    <option value="furnished">Fully furnished</option>
                    <option value="semi">Semi-furnished</option>
                    <option value="unfurnished">Unfurnished</option>
                  </NativeSelect>
                </FormField>
              </div>
              <div className="mt-6 flex flex-wrap gap-8">
                <ToggleField label="Featured on the home page" checked={values.isFeatured} onChange={(v) => set("isFeatured", v)} />
                <FormField label="Order" htmlFor="sortOrder" className="w-28">
                  <Input id="sortOrder" inputMode="numeric" value={values.sortOrder} onChange={(e) => set("sortOrder", e.target.value)} className={inputClass} />
                </FormField>
              </div>
            </Panel>
            <Panel title="Amenities">
              <CheckGrid options={AMENITY_LABEL} selected={values.amenities} onChange={(v) => set("amenities", v)} />
              <FormField label="Video or virtual tour URL" htmlFor="videoUrl" error={err("videoUrl")} className="mt-5">
                <Input id="videoUrl" value={values.videoUrl} onChange={(e) => set("videoUrl", e.target.value)} placeholder="https://youtube.com/…" className={inputClass} />
              </FormField>
            </Panel>
          </TabsContent>

          <TabsContent value="price" className="mt-6">
            <Panel title="Price" description="Always in IDR. Visitors see an estimate in their own currency.">
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField label="Price (IDR)" htmlFor="priceIdr" hint="Leave empty for “Price on request”." error={err("priceIdr")}>
                  <Input id="priceIdr" inputMode="numeric" value={values.priceIdr} onChange={(e) => set("priceIdr", e.target.value.replace(/[^\d]/g, ""))} className={inputClass} />
                </FormField>
                <FormField label="Price is" htmlFor="pricePeriod">
                  <NativeSelect id="pricePeriod" value={values.pricePeriod} onChange={(e) => set("pricePeriod", e.target.value as Values["pricePeriod"])}>
                    <option value="total">Total</option>
                    <option value="per_year">Per year</option>
                    <option value="per_month">Per month</option>
                  </NativeSelect>
                </FormField>
              </div>
              {values.priceIdr && (
                <p className="mt-3 text-sm text-muted-foreground">= IDR {Number(values.priceIdr).toLocaleString("id-ID")}</p>
              )}
              <div className="mt-6">
                <ToggleField label="Negotiable" checked={values.isNegotiable} onChange={(v) => set("isNegotiable", v)} />
              </div>
            </Panel>
          </TabsContent>

          <TabsContent value="ownership" className="mt-6 grid gap-6">
            {isRent ? (
              <Panel>
                <p className="text-sm text-muted-foreground">Ownership and legal details are not shown for rentals.</p>
              </Panel>
            ) : (
              <>
                <Panel title="Ownership" description="Answers “Can I own this?” — the first question foreign buyers ask.">
                  <div className="grid gap-5 sm:grid-cols-3">
                    <FormField label="Title type" htmlFor="ownership">
                      <NativeSelect id="ownership" value={values.ownership} onChange={(e) => set("ownership", e.target.value)}>
                        <option value="">Not set — show “Ask us”</option>
                        {Object.entries(OWNERSHIP_LABEL).map(([k, l]) => (
                          <option key={k} value={k}>
                            {l}
                          </option>
                        ))}
                      </NativeSelect>
                    </FormField>
                    {values.ownership === "leasehold" && (
                      <>
                        <NumberField label="Years remaining" k="leaseYearsLeft" values={values} set={set} err={err} />
                        <FormField label="Extension option" htmlFor="leaseExtendable">
                          <NativeSelect id="leaseExtendable" value={values.leaseExtendable} onChange={(e) => set("leaseExtendable", e.target.value)}>
                            <option value="">Unknown</option>
                            <option value="true">Yes</option>
                            <option value="false">No</option>
                          </NativeSelect>
                        </FormField>
                      </>
                    )}
                  </div>
                  <FormField label="Note for foreign buyers" htmlFor="foreignEligibility" className="mt-5">
                    <Textarea id="foreignEligibility" rows={3} value={values.foreignEligibility} onChange={(e) => set("foreignEligibility", e.target.value)} className="bg-card" />
                  </FormField>
                </Panel>
                <Panel title="Legal checklist" description="Documents marked “Ask us” are hidden and replaced by an ask button.">
                  <Repeater
                    rows={values.legalDocs}
                    onChange={(r) => set("legalDocs", r)}
                    blank={{ doc: "", status: "available" as DocStatus, note: "" }}
                    addLabel="Add document"
                    render={(row, update) => (
                      <div className="grid flex-1 gap-2 sm:grid-cols-[1fr_160px_1fr]">
                        <Input aria-label="Document" placeholder="e.g. Land certificate (SHM)" value={row.doc} onChange={(e) => update({ ...row, doc: e.target.value })} className={inputClass} />
                        <NativeSelect aria-label="Status" value={row.status} onChange={(e) => update({ ...row, status: e.target.value as DocStatus })}>
                          <option value="available">Available</option>
                          <option value="in_progress">In progress</option>
                          <option value="not_applicable">Not applicable</option>
                          <option value="unknown">Ask us</option>
                        </NativeSelect>
                        <Input aria-label="Note" placeholder="Note (optional)" value={row.note ?? ""} onChange={(e) => update({ ...row, note: e.target.value })} className={inputClass} />
                      </div>
                    )}
                  />
                </Panel>
              </>
            )}
          </TabsContent>

          <TabsContent value="location" className="mt-6 grid gap-6">
            <Panel title="Location">
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField label="Area" htmlFor="areaId">
                  <NativeSelect id="areaId" value={values.areaId} onChange={(e) => set("areaId", e.target.value)}>
                    <option value="">—</option>
                    {areas.map((a) => (
                      <option key={a.slug} value={a.slug}>
                        {a.name}
                      </option>
                    ))}
                  </NativeSelect>
                </FormField>
                <FormField label="Address / neighbourhood" htmlFor="address">
                  <Input id="address" value={values.address} onChange={(e) => set("address", e.target.value)} className={inputClass} />
                </FormField>
                <FormField label="Latitude" htmlFor="lat" error={err("lat")}>
                  <Input id="lat" value={values.lat} onChange={(e) => set("lat", e.target.value)} placeholder="-8.1592" className={inputClass} />
                </FormField>
                <FormField label="Longitude" htmlFor="lng" error={err("lng")}>
                  <Input id="lng" value={values.lng} onChange={(e) => set("lng", e.target.value)} placeholder="115.0258" className={inputClass} />
                </FormField>
              </div>
              <div className="mt-5">
                <ToggleField label="Show the exact location (otherwise the map shows the general area)" checked={values.showExactLocation} onChange={(v) => set("showExactLocation", v)} />
              </div>
            </Panel>
            <Panel title="Drive times" description="At least 4: beach, airport, town and hospital.">
              <Repeater
                rows={values.nearby}
                onChange={(r) => set("nearby", r)}
                blank={{ place: "", kind: "beach" as NearbyKind, minutes: "" }}
                addLabel="Add place"
                error={err("nearby")}
                render={(row, update) => (
                  <div className="grid flex-1 gap-2 sm:grid-cols-[1fr_150px_110px]">
                    <Input aria-label="Place" placeholder="e.g. Lovina Beach" value={row.place} onChange={(e) => update({ ...row, place: e.target.value })} className={inputClass} />
                    <NativeSelect aria-label="Kind" value={row.kind} onChange={(e) => update({ ...row, kind: e.target.value as NearbyKind })}>
                      {Object.entries(NEARBY_LABEL).map(([k, l]) => (
                        <option key={k} value={k}>
                          {l}
                        </option>
                      ))}
                    </NativeSelect>
                    <Input aria-label="Minutes by car" placeholder="min" inputMode="numeric" value={String(row.minutes)} onChange={(e) => update({ ...row, minutes: e.target.value.replace(/\D/g, "") })} className={inputClass} />
                  </div>
                )}
              />
            </Panel>
          </TabsContent>

          <TabsContent value="costs" className="mt-6">
            <Panel title={isRent ? "Deposit & extra costs" : "Costs on top of the price"} description="Shown with a “not legal or tax advice” note.">
              <Repeater
                rows={values.extraCosts}
                onChange={(r) => set("extraCosts", r)}
                blank={{ item: "", estimate: "" }}
                addLabel="Add cost"
                error={err("extraCosts")}
                render={(row, update) => (
                  <div className="grid flex-1 gap-2 sm:grid-cols-2">
                    <Input aria-label="Item" placeholder="e.g. Notary / PPAT fee" value={row.item} onChange={(e) => update({ ...row, item: e.target.value })} className={inputClass} />
                    <Input aria-label="Estimate" placeholder="e.g. ≈ 1%" value={row.estimate} onChange={(e) => update({ ...row, estimate: e.target.value })} className={inputClass} />
                  </div>
                )}
              />
            </Panel>
          </TabsContent>

          <TabsContent value="rental" className="mt-6">
            {isRent ? (
              <Panel title="Rental terms" description="Answers “When can I move in and what's included?”">
                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField label="Available from" htmlFor="availableFrom" error={err("availableFrom")}>
                    <Input id="availableFrom" type="date" value={values.availableFrom} onChange={(e) => set("availableFrom", e.target.value)} className={inputClass} />
                  </FormField>
                  <FormField label="Minimum stay" htmlFor="minimumStay">
                    <Input id="minimumStay" value={values.minimumStay} onChange={(e) => set("minimumStay", e.target.value)} placeholder="e.g. 12 months" className={inputClass} />
                  </FormField>
                </div>
                <p className="mt-6 mb-3 text-sm font-medium">Included in the rent</p>
                <CheckGrid options={INCLUDED_LABEL} selected={values.included} onChange={(v) => set("included", v)} />
              </Panel>
            ) : (
              <Panel title="Holiday-rental potential (optional)" description="Only shown when both rate and occupancy are filled. Always state the source.">
                <div className="grid gap-5 sm:grid-cols-2">
                  <NumberField label="Typical nightly rate (IDR)" k="rentalNightlyIdr" values={values} set={set} err={err} />
                  <NumberField label="Occupancy (%)" k="rentalOccupancyPct" values={values} set={set} err={err} />
                </div>
                <FormField label="Source" htmlFor="rentalSourceNote" className="mt-5" hint="e.g. “Based on 2025 bookings of three comparable villas.”">
                  <Input id="rentalSourceNote" value={values.rentalSourceNote} onChange={(e) => set("rentalSourceNote", e.target.value)} className={inputClass} />
                </FormField>
              </Panel>
            )}
          </TabsContent>

          <TabsContent value="photos" className="mt-6">
            {property ? (
              <PhotoManager key={property.images.map((i) => i.id).join()} propertyId={property.id} initial={property.images} demo={demo} />
            ) : (
              <Panel>
                <p className="text-sm text-muted-foreground">Save the property first, then add photos.</p>
              </Panel>
            )}
          </TabsContent>

          <TabsContent value="seo" className="mt-6">
            <Panel title="Search engines" description="Leave empty to use the title and summary.">
              <div className="grid gap-5">
                <FormField label={`SEO title (${values.seoTitle.length}/70)`} htmlFor="seoTitle" error={err("seoTitle")}>
                  <Input id="seoTitle" value={values.seoTitle} onChange={(e) => set("seoTitle", e.target.value)} className={inputClass} />
                </FormField>
                <FormField label={`Meta description (${values.seoDescription.length}/170)`} htmlFor="seoDescription" error={err("seoDescription")}>
                  <Textarea id="seoDescription" rows={3} value={values.seoDescription} onChange={(e) => set("seoDescription", e.target.value)} className="bg-card" />
                </FormField>
              </div>
            </Panel>
          </TabsContent>
        </Tabs>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <Panel title="Completeness" description="How many buyer questions this page answers.">
            <div className="flex items-end justify-between">
              <span className={cn("font-display text-[3rem] leading-none", score.score < PUBLISH_WARNING_THRESHOLD && "text-warning")}>{score.score}%</span>
              <span className="text-xs text-muted-foreground">target ≥ 80%</span>
            </div>
            <Progress value={score.score} className="mt-3 h-2" />
            {score.missing.length > 0 ? (
              <ul className="mt-5 grid gap-2 text-sm">
                {score.missing.map((m) => (
                  <li key={m} className="flex gap-2 text-muted-foreground">
                    <AlertTriangleIcon className="mt-0.5 size-3.5 shrink-0 text-warning" /> {m}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-5 text-sm text-success">Every key question is answered.</p>
            )}
            {property && (
              <Link href={`/admin/faqs?property=${property.id}`} className="mt-5 inline-block text-sm font-semibold text-primary underline-offset-4 hover:underline">
                Manage this property&apos;s FAQs ({faqCount}) →
              </Link>
            )}
          </Panel>
        </aside>
      </div>
    </div>
  );
}

type NumericKey = "bedrooms" | "bathrooms" | "yearBuilt" | "buildingSizeM2" | "landSizeM2" | "leaseYearsLeft" | "rentalNightlyIdr" | "rentalOccupancyPct";

function NumberField({
  label,
  k,
  values,
  set,
  err,
}: {
  label: string;
  k: NumericKey;
  values: Values;
  set: <K extends keyof Values>(key: K, value: Values[K]) => void;
  err: (k: string) => string | undefined;
}) {
  return (
    <FormField label={label} htmlFor={k} error={err(k)}>
      <Input id={k} inputMode="decimal" value={values[k]} onChange={(e) => set(k, e.target.value.replace(/[^\d.]/g, ""))} className={inputClass} aria-invalid={Boolean(err(k))} />
    </FormField>
  );
}

function ToggleField({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm">
      <Switch checked={checked} onCheckedChange={onChange} />
      {label}
    </label>
  );
}

function CheckGrid({ options, selected, onChange }: { options: Record<string, string>; selected: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {Object.entries(options).map(([key, label]) => {
        const on = selected.includes(key);
        return (
          <label key={key} className={cn("flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm", on ? "border-primary bg-primary/5" : "border-border")}>
            <input
              type="checkbox"
              checked={on}
              onChange={() => onChange(on ? selected.filter((s) => s !== key) : [...selected, key])}
              className="accent-(--primary)"
            />
            {label}
          </label>
        );
      })}
    </div>
  );
}

function Repeater<T>({
  rows,
  onChange,
  blank,
  render,
  addLabel,
  error,
}: {
  rows: T[];
  onChange: (rows: T[]) => void;
  blank: T;
  render: (row: T, update: (row: T) => void) => React.ReactNode;
  addLabel: string;
  error?: string;
}) {
  return (
    <div className="grid gap-3">
      {rows.length === 0 && <p className="text-sm text-muted-foreground">Nothing added yet.</p>}
      {rows.map((row, i) => (
        <div key={i} className="flex items-start gap-2">
          {render(row, (next) => onChange(rows.map((r, j) => (j === i ? next : r))))}
          <Button type="button" variant="ghost" size="icon-lg" aria-label="Remove row" onClick={() => onChange(rows.filter((_, j) => j !== i))}>
            <Trash2Icon />
          </Button>
        </div>
      ))}
      {error && <p className="text-xs text-destructive">{error}</p>}
      <Button type="button" variant="outline" size="sm" className="w-fit" onClick={() => onChange([...rows, blank])}>
        <PlusIcon /> {addLabel}
      </Button>
    </div>
  );
}
