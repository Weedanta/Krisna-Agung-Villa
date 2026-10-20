import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { Logo } from "@/components/site/logo";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminFooterLinks, AdminNavLinks, AdminNavLinksStatic } from "@/components/admin/sidebar";
import { getAdminContext, getAdminInquiries } from "@/lib/admin-data";

export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <div className="lg:grid lg:min-h-svh lg:grid-cols-[248px_1fr]">
      <aside className="border-b border-border bg-card lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col lg:border-r lg:border-b-0">
        <div className="flex h-14 items-center justify-between pr-2 pl-5 lg:h-auto lg:px-6 lg:pt-7 lg:pb-8">
          <div className="flex items-baseline gap-2">
            <Logo />
            <span className="text-label">Admin</span>
          </div>
          <div className="lg:hidden">
            <AdminFooterLinks compact />
          </div>
        </div>
        <nav aria-label="Admin" className="px-3 pb-2 lg:flex-1 lg:pb-3">
          <Suspense fallback={<AdminNavLinksStatic />}>
            <NavWithCount />
          </Suspense>
        </nav>
        <div className="hidden border-t border-border px-3 py-4 lg:block">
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
        <div role="note" className="border-b border-border bg-secondary/50">
          <p className="mx-auto flex max-w-6xl gap-3 px-5 py-2.5 text-[0.8125rem] leading-relaxed text-foreground/80 md:px-10">
            <span aria-hidden="true" className="mt-[0.45rem] size-1.5 shrink-0 rounded-full bg-warning" />
            <span>
              <strong className="font-medium text-foreground">Demo mode.</strong> Supabase isn&apos;t connected, so you&apos;re seeing sample data.
              Inquiry statuses can be changed; other edits are not saved. Add the keys from <code className="text-[0.75rem]">.env.example</code> to go
              live.
            </span>
          </p>
        </div>
      )}
      <main className="mx-auto max-w-6xl px-5 pt-8 pb-16 md:px-10 md:pt-12 md:pb-24">{children}</main>
    </>
  );
}

function PanelSkeleton() {
  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-5 pt-8 md:px-10 md:pt-12" aria-hidden="true">
      <div className="grid gap-3">
        <Skeleton className="h-11 w-60 bg-secondary/70" />
        <Skeleton className="h-4 w-72 max-w-full bg-secondary/70" />
      </div>
      <div className="grid gap-8 lg:grid-cols-[7fr_5fr]">
        <Skeleton className="h-56 bg-secondary/70" />
        <Skeleton className="h-56 bg-secondary/70" />
      </div>
      <Skeleton className="h-48 bg-secondary/70" />
    </div>
  );
}
