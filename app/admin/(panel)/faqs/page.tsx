import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminListSkeleton } from "@/components/admin/skeleton";
import { AdminPageHeader } from "@/components/admin/ui";
import { FaqManager } from "@/components/admin/faq-manager";
import { getAdminFaqs, getAdminProperties } from "@/lib/admin-data";

export const metadata: Metadata = { title: "FAQs" };

export default function AdminFaqsPage({ searchParams }: PageProps<"/admin/faqs">) {
  return (
    <div className="grid gap-10">
      <AdminPageHeader
        title="FAQs"
        description="Every answer here is one less repeated question on WhatsApp. Site-wide questions appear on the FAQ page; property questions on that listing."
      />
      <Suspense fallback={<AdminListSkeleton />}>
        <Manager searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Manager({ searchParams }: Pick<PageProps<"/admin/faqs">, "searchParams">) {
  const { property } = await searchParams;
  const [faqs, properties] = await Promise.all([getAdminFaqs(), getAdminProperties()]);
  const list = properties.filter((p) => p.status !== "archived").map((p) => ({ id: p.id, title: p.title }));
  const initial = typeof property === "string" && list.some((p) => p.id === property) ? property : null;
  return <FaqManager key={initial ?? "global"} faqs={faqs} properties={list} initialProperty={initial} />;
}
