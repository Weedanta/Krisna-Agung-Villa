import type { Metadata } from "next";
import { PropertyForm } from "@/components/admin/property-form";
import { getAdminContext, getAdminProperties } from "@/lib/admin-data";
import { getAreas } from "@/lib/data";

export const metadata: Metadata = { title: "New property" };

export default async function NewPropertyPage() {
  const [ctx, properties, areas] = await Promise.all([getAdminContext(), getAdminProperties(), getAreas()]);
  return <PropertyForm property={null} areas={areas} takenSlugs={properties.map((p) => p.slug)} faqCount={0} demo={ctx.demo} />;
}
