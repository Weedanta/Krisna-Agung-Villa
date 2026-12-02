"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { ArrowRightIcon, CheckIcon, ExternalLinkIcon, Loader2Icon, PlusIcon, Trash2Icon } from "lucide-react";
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
import { AdminPageHeader, FormField, inputClass, NativeSelect, Notice, Panel, riseClass, textareaClass } from "./ui";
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
  landSizeFrom: boolean;
  buildingSizeNote: string;
  plannedUnits: string;
  character: string;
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
    landSizeFrom: p?.landSizeFrom ?? false,
    buildingSizeNote: p?.buildingSizeNote ?? "",
    plannedUnits: s(p?.plannedUnits),
    character: p?.character ?? "",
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
      toast.warning(`Publishing at ${score.score}%. Buyers will see "Ask us" for: ${score.missing.slice(0, 2).join(", ")}.`);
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
    <div className="grid gap-8 pb-20 lg:pb-0">
      <AdminPageHeader
        title={property ? "Edit property" : "New property"}
        description={property ? property.title : "Start with the basics. You can save a draft at any time."}
        actions={
          <>
            {property && (property.status === "published" || property.status === "sold") && (
              <Button asChild variant="outline" size="lg" className="h-11 bg-card px-4">
                <Link href={`/properties/${property.slug}`} target="_blank">
                  <ExternalLinkIcon /> View
                </Link>
              </Button>
            )}
            <Button size="lg" className="hidden h-11 px-5 lg:inline-flex" onClick={submit} disabled={pending}>
              {pending && <Loader2Icon className="animate-spin" />} Save
            </Button>
          </>
        }
      />

      {demo && <Notice>Demo mode: you can explore the form, but saving needs Supabase.</Notice>}

      <div className={cn("grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-10", riseClass)} style={{ animationDelay: "80ms" }}>
        <Tabs defaultValue="basics" className="min-w-0 gap-0">
          <div className="-mx-5 overflow-x-auto border-b border-border px-5 [scrollbar-width:none] md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden">
            <TabsList variant="line" className="h-auto w-max justify-start gap-1 rounded-none p-0 group-data-horizontal/tabs:h-auto">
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
              <TabsTrigger
                key={v}
                value={v}
                className="h-11 flex-none px-3 text-muted-foreground group-data-horizontal/tabs:after:bottom-0 group-data-horizontal/tabs:after:h-px hover:text-foreground data-active:text-foreground"
              >
                {l}
              </TabsTrigger>
            ))}
            </TabsList>
          </div>

          <TabsContent value="basics" className="mt-6 grid gap-6 animate-in fade-in-0 slide-in-from-bottom-1 duration-500">
            <Panel>
              <div className="grid gap-5">
                <FormField label="Title" htmlFor="title" error={err("title")}>
                  <Input id="title" value={values.title} onChange={(e) => onTitle(e.target.value)} className={inputClass} aria-invalid={Boolean(err("title"))} />
                </FormField>
                <FormField label="URL" htmlFor="slug" error={err("slug")} hint={`villakrisnaagung.com/properties/${values.slug || "..."}`}>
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
                  <Textarea id="summary" rows={2} value={values.summary} onChange={(e) => set("summary", e.target.value)} className={textareaClass} />
                </FormField>
                <FormField label="Description" htmlFor="description" hint={`Blank line = new paragraph. ${values.description.trim().split(/\s+/).filter(Boolean).length} words (150+ recommended).`}>
                  <Textarea id="description" rows={10} value={values.description} onChange={(e) => set("description", e.target.value)} className={textareaClass} />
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
                    <option value="draft">Draft (not public)</option>
                    <option value="published">Published</option>
                    <option value="sold">Sold (public, marked as sold)</option>
                    <option value="archived">Archived (hidden)</option>
                  </NativeSelect>
                </FormField>
              </div>
              <div className="mt-5 grid gap-5 sm:grid-cols-3">
                <NumberField label="Bedrooms" k="bedrooms" values={values} set={set} err={err} />
                <NumberField label="Bathrooms" k="bathrooms" values={values} set={set} err={err} />
                <NumberField label="Year built" k="yearBuilt" values={values} set={set} err={err} />
                <NumberField label="Building (m²)" k="buildingSizeM2" values={values} set={set} err={err} />
                <NumberField label="Land (m²)" k="landSizeM2" values={values} set={set} err={err} />
                <FormField label="Building size note" htmlFor="buildingSizeNote" error={err("buildingSizeNote")}>
                  <Input
                    id="buildingSizeNote"
                    placeholder="e.g. Subject to design"
                    value={values.buildingSizeNote}
                    onChange={(e) => set("buildingSizeNote", e.target.value)}
                    className={inputClass}
                  />
                </FormField>
                <NumberField label="Planned units" k="plannedUnits" values={values} set={set} err={err} />
                <FormField label="Furnishing" htmlFor="furnishing">
                  <NativeSelect id="furnishing" value={values.furnishing} onChange={(e) => set("furnishing", e.target.value)}>
                    <option value="">Not set</option>
                    <option value="furnished">Fully furnished</option>
                    <option value="semi">Semi-furnished</option>
                    <option value="unfurnished">Unfurnished</option>
                  </NativeSelect>
                </FormField>
              </div>
              <FormField label="Cluster character (home page table)" htmlFor="character" error={err("character")} className="mt-5">
                <Input
                  id="character"
                  placeholder="e.g. Sunrise and rice-field views"
                  value={values.character}
                  onChange={(e) => set("character", e.target.value)}
                  className={inputClass}
                />
              </FormField>
              <div className="mt-6 flex flex-wrap gap-8">
                <ToggleField label="Land size is a starting size (“From …”)" checked={values.landSizeFrom} onChange={(v) => set("landSizeFrom", v)} />
                <ToggleField label="Featured on the home page" checked={values.isFeatured} onChange={(v) => set("isFeatured", v)} />
                <FormField label="Order" htmlFor="sortOrder" className="w-28">
                  <Input id="sortOrder" inputMode="numeric" value={values.sortOrder} onChange={(e) => set("sortOrder", e.target.value)} className={inputClass} />
                </FormField>
              </div>
            </Panel>
            <Panel title="Amenities">
              <CheckGrid options={AMENITY_LABEL} selected={values.amenities} onChange={(v) => set("amenities", v)} />
              <FormField label="Video or virtual tour URL" htmlFor="videoUrl" error={err("videoUrl")} className="mt-5">
                <Input id="videoUrl" value={values.videoUrl} onChange={(e) => set("videoUrl", e.target.value)} placeholder="https://youtube.com/watch?v=" className={inputClass} />
              </FormField>
            </Panel>
          </TabsContent>

          <TabsContent value="price" className="mt-6 animate-in fade-in-0 slide-in-from-bottom-1 duration-500">
            <Panel title="Price" description="Always in IDR. Visitors see an estimate in their own currency.">
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField label="Price (IDR)" htmlFor="priceIdr" hint={'Leave empty to show "Price on request".'} error={err("priceIdr")}>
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

          <TabsContent value="ownership" className="mt-6 grid gap-6 animate-in fade-in-0 slide-in-from-bottom-1 duration-500">
            {isRent ? (
              <Panel>
                <p className="text-sm text-muted-foreground">Ownership and legal details are not shown for rentals.</p>
              </Panel>
            ) : (
              <>
                <Panel title="Ownership" description={'Answers "Can I own this?", the first question foreign buyers ask.'}>
                  <div className="grid gap-5 sm:grid-cols-3">
                    <FormField label="Title type" htmlFor="ownership">
                      <NativeSelect id="ownership" value={values.ownership} onChange={(e) => set("ownership", e.target.value)}>
                        <option value="">Not set (shows &quot;Ask us&quot;)</option>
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
                    <Textarea id="foreignEligibility" rows={3} value={values.foreignEligibility} onChange={(e) => set("foreignEligibility", e.target.value)} className={textareaClass} />
                  </FormField>
                </Panel>
                <Panel title="Legal checklist" description={'Documents marked "Ask us" are hidden and replaced by an ask button.'}>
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

          <TabsContent value="location" className="mt-6 grid gap-6 animate-in fade-in-0 slide-in-from-bottom-1 duration-500">
            <Panel title="Location">
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField label="Area" htmlFor="areaId">
                  <NativeSelect id="areaId" value={values.areaId} onChange={(e) => set("areaId", e.target.value)}>
                    <option value="">Not set</option>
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

          <TabsContent value="costs" className="mt-6 animate-in fade-in-0 slide-in-from-bottom-1 duration-500">
            <Panel title={isRent ? "Deposit & extra costs" : "Costs on top of the price"} description={'Shown with a "not legal or tax advice" note.'}>
              <Repeater
                rows={values.extraCosts}
                onChange={(r) => set("extraCosts", r)}
                blank={{ item: "", estimate: "" }}
                addLabel="Add cost"
                error={err("extraCosts")}
                render={(row, update) => (
                  <div className="grid flex-1 gap-2 sm:grid-cols-2">
                    <Input aria-label="Item" placeholder="e.g. Notary / PPAT fee" value={row.item} onChange={(e) => update({ ...row, item: e.target.value })} className={inputClass} />
                    <Input aria-label="Estimate" placeholder="e.g. about 1%" value={row.estimate} onChange={(e) => update({ ...row, estimate: e.target.value })} className={inputClass} />
                  </div>
                )}
              />
            </Panel>
          </TabsContent>

          <TabsContent value="rental" className="mt-6 animate-in fade-in-0 slide-in-from-bottom-1 duration-500">
            {isRent ? (
              <Panel title="Rental terms" description={"Answers \"When can I move in and what's included?\""}>
                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField label="Available from" htmlFor="availableFrom" error={err("availableFrom")}>
                    <Input id="availableFrom" type="date" value={values.availableFrom} onChange={(e) => set("availableFrom", e.target.value)} className={inputClass} />
                  </FormField>
                  <FormField label="Minimum stay" htmlFor="minimumStay">
                    <Input id="minimumStay" value={values.minimumStay} onChange={(e) => set("minimumStay", e.target.value)} placeholder="e.g. 12 months" className={inputClass} />
                  </FormField>
                </div>
                <p className="mt-7 mb-3 text-[0.8125rem] font-medium">Included in the rent</p>
                <CheckGrid options={INCLUDED_LABEL} selected={values.included} onChange={(v) => set("included", v)} />
              </Panel>
            ) : (
              <Panel title="Holiday-rental potential (optional)" description="Only shown when both rate and occupancy are filled. Always state the source.">
                <div className="grid gap-5 sm:grid-cols-2">
                  <NumberField label="Typical nightly rate (IDR)" k="rentalNightlyIdr" values={values} set={set} err={err} />
                  <NumberField label="Occupancy (%)" k="rentalOccupancyPct" values={values} set={set} err={err} />
                </div>
                <FormField label="Source" htmlFor="rentalSourceNote" className="mt-5" hint={'e.g. "Based on 2025 bookings of three comparable villas."'}>
                  <Input id="rentalSourceNote" value={values.rentalSourceNote} onChange={(e) => set("rentalSourceNote", e.target.value)} className={inputClass} />
                </FormField>
              </Panel>
            )}
          </TabsContent>

          <TabsContent value="photos" className="mt-6 animate-in fade-in-0 slide-in-from-bottom-1 duration-500">
            {property ? (
              <PhotoManager key={property.images.map((i) => i.id).join()} propertyId={property.id} initial={property.images} demo={demo} />
            ) : (
              <Panel>
                <p className="text-sm text-muted-foreground">Save the property first, then add photos.</p>
              </Panel>
            )}
          </TabsContent>

          <TabsContent value="seo" className="mt-6 animate-in fade-in-0 slide-in-from-bottom-1 duration-500">
            <Panel title="Search engines" description="Leave empty to use the title and summary.">
              <div className="grid gap-5">
                <FormField label={`SEO title (${values.seoTitle.length}/70)`} htmlFor="seoTitle" error={err("seoTitle")}>
                  <Input id="seoTitle" value={values.seoTitle} onChange={(e) => set("seoTitle", e.target.value)} className={inputClass} />
                </FormField>
                <FormField label={`Meta description (${values.seoDescription.length}/170)`} htmlFor="seoDescription" error={err("seoDescription")}>
                  <Textarea id="seoDescription" rows={3} value={values.seoDescription} onChange={(e) => set("seoDescription", e.target.value)} className={textareaClass} />
                </FormField>
              </div>
            </Panel>
          </TabsContent>
        </Tabs>

        <aside className="lg:sticky lg:top-8 lg:self-start" aria-labelledby="completeness-title">
          <section className="rounded-xl border border-border bg-card p-5 md:p-6">
            <h2 id="completeness-title" className="text-[1.0625rem] font-medium tracking-[-0.015em]">
              Completeness
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">How many buyer questions this page answers.</p>
            <div className="mt-6 flex items-end justify-between gap-4">
              <span
                aria-live="polite"
                className={cn("text-[3.5rem] leading-[0.9] font-light tracking-[-0.05em] tabular-nums", score.score < PUBLISH_WARNING_THRESHOLD && "text-warning")}
              >
                {score.score}%
              </span>
              <span className="pb-1 text-label">Target 80% or more</span>
            </div>
            <Progress value={score.score} className="mt-4 h-[3px] bg-border [&>[data-slot=progress-indicator]]:duration-700 [&>[data-slot=progress-indicator]]:ease-(--ease-expo)" />
            {score.missing.length > 0 ? (
              <ul className="mt-6 divide-y divide-border border-t border-border text-sm">
                {score.missing.map((m) => (
                  <li key={m} className="flex items-start gap-2.5 py-2.5 text-muted-foreground animate-in fade-in-0 duration-300">
                    <span aria-hidden="true" className="mt-[0.45rem] size-1.5 shrink-0 rounded-full bg-warning" /> {m}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-6 flex items-center gap-2 border-t border-border pt-4 text-sm text-success">
                <CheckIcon className="size-4" aria-hidden="true" /> Every key question is answered.
              </p>
            )}
            {property && (
              <Link href={`/admin/faqs?property=${property.id}`} className="group mt-5 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-accent">
                <span className="link-draw">Manage this property&apos;s FAQs ({faqCount})</span>
                <ArrowRightIcon className="size-3.5 transition-transform duration-500 ease-(--ease-expo) group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            )}
          </section>
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-border bg-card px-5 py-3 lg:hidden">
        <p className={cn("text-sm tabular-nums", score.score < PUBLISH_WARNING_THRESHOLD ? "text-warning" : "text-muted-foreground")}>{score.score}% complete</p>
        <Button size="lg" className="ml-auto h-11 px-6" onClick={submit} disabled={pending}>
          {pending && <Loader2Icon className="animate-spin" />} Save
        </Button>
      </div>
    </div>
  );
}

type NumericKey = "plannedUnits" | "bedrooms" | "bathrooms" | "yearBuilt" | "buildingSizeM2" | "landSizeM2" | "leaseYearsLeft" | "rentalNightlyIdr" | "rentalOccupancyPct";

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
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
      <Switch checked={checked} onCheckedChange={onChange} />
      {label}
    </label>
  );
}

function CheckGrid({ options, selected, onChange }: { options: Record<string, string>; selected: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 sm:grid-cols-3">
      {Object.entries(options).map(([key, label]) => {
        const on = selected.includes(key);
        return (
          <label
            key={key}
            className={cn(
              "relative flex min-h-11 cursor-pointer items-center gap-2.5 rounded-md border px-3 py-2 text-sm transition-colors duration-300 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent",
              on ? "border-foreground/60 bg-foreground/[0.04] text-foreground" : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground",
            )}
          >
            <input
              type="checkbox"
              checked={on}
              onChange={() => onChange(on ? selected.filter((s) => s !== key) : [...selected, key])}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className={cn(
                "grid size-4 shrink-0 place-items-center rounded-[4px] border transition-colors duration-300",
                on ? "border-foreground bg-foreground text-background" : "border-input bg-card",
              )}
            >
              {on && <CheckIcon className="size-3" strokeWidth={2.5} />}
            </span>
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
      {rows.length === 0 && <p className="rounded-md border border-dashed border-border px-4 py-5 text-sm text-muted-foreground">Nothing added yet.</p>}
      {rows.map((row, i) => (
        <div key={i} className="flex items-start gap-2 border-b border-border pb-3 animate-in fade-in-0 slide-in-from-top-1 duration-300 last-of-type:border-b-0 sm:border-b-0 sm:pb-0">
          {render(row, (next) => onChange(rows.map((r, j) => (j === i ? next : r))))}
          <Button
            type="button"
            variant="ghost"
            className="size-11 shrink-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            aria-label="Remove row"
            onClick={() => onChange(rows.filter((_, j) => j !== i))}
          >
            <Trash2Icon />
          </Button>
        </div>
      ))}
      {error && <p className="text-[0.8125rem] text-destructive">{error}</p>}
      <Button type="button" variant="outline" size="lg" className="h-11 w-fit bg-card px-4" onClick={() => onChange([...rows, blank])}>
        <PlusIcon /> {addLabel}
      </Button>
    </div>
  );
}
