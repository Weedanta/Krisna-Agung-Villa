import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { Logo } from "@/components/site/logo";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminFooterLinks, AdminNavLinks, AdminNavLinksStatic } from "@/components/admin/sidebar";
import { getAdminContext, getAdminInquiries } from "@/lib/admin-data";

export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <div className="lg:grid lg:min-h-svh lg:grid-cols-[240px_1fr]">
      <aside className="border-b border-border bg-card lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between px-5 py-5">
          <Logo />
        </div>
        <nav aria-label="Admin" className="px-3 pb-3 lg:flex-1">
          <Suspense fallback={<AdminNavLinksStatic />}>
            <NavWithCount />
          </Suspense>
        </nav>
        <div className="hidden border-t border-border p-3 lg:block">
          <AdminFooterLinks />
        </div>
      </aside>
      <div className="min-w-0">
        <Suspense fallback={<PanelSkeleton />}>
          <Gate>{children}</Gate>
        </Suspense>
      </div>
    </div>
  );
}

async function NavWithCount() {
  const ctx = await getAdminContext();
  const newCount = ctx.user ? (await getAdminInquiries()).filter((i) => i.status === "new").length : 0;
  return <AdminNavLinks newCount={newCount} />;
}

/** Server-side admin check for every panel page (the proxy guard is only optimistic). */
async function Gate({ children }: { children: ReactNode }) {
  const ctx = await getAdminContext();
  if (!ctx.user) redirect("/admin/login");
  return (
    <>
      {ctx.demo && (
        <div className="border-b border-warning/40 bg-warning/10 px-6 py-3 text-sm">
          <strong>Demo mode.</strong> Supabase isn&apos;t connected, so you&apos;re seeing sample data. Inquiry statuses can be changed; other edits
          are not saved. Add the keys from <code>.env.example</code> to go live.
        </div>
      )}
      <main className="mx-auto max-w-6xl px-5 py-8 md:px-8 md:py-10">{children}</main>
      <div className="border-t border-border p-3 lg:hidden">
        <AdminFooterLinks />
      </div>
    </>
  );
}

function PanelSkeleton() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-5 py-10 md:px-8" aria-hidden="true">
      <Skeleton className="h-10 w-64" />
      <div className="grid gap-4 md:grid-cols-3">
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </div>
      <Skeleton className="h-64" />
    </div>
  );
}
