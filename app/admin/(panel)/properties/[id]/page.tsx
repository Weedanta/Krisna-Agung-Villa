import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PropertyForm } from "@/components/admin/property-form";
import { AdminListSkeleton } from "@/components/admin/skeleton";
import { getAdminContext, getAdminFaqs, getAdminProperties } from "@/lib/admin-data";
import { getAreas } from "@/lib/data";

export const metadata: Metadata = { title: "Edit property" };

export default function EditPropertyPage({ params }: PageProps<"/admin/properties/[id]">) {
  return (
    <Suspense fallback={<AdminListSkeleton />}>
      <Editor params={params} />
    </Suspense>
  );
}

async function Editor({ params }: Pick<PageProps<"/admin/properties/[id]">, "params">) {
  const { id } = await params;
  const [ctx, properties, areas, faqs] = await Promise.all([getAdminContext(), getAdminProperties(), getAreas(), getAdminFaqs()]);
  const property = properties.find((p) => p.id === id);
  if (!property) notFound();

  return (
    <PropertyForm
      property={property}
      areas={areas}
      takenSlugs={properties.filter((p) => p.id !== id).map((p) => p.slug)}
      faqCount={faqs.filter((f) => f.propertyId === id).length}
      demo={ctx.demo}
    />
  );
}
