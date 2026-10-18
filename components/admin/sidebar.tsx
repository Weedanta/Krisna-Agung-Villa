"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2Icon, ExternalLinkIcon, HelpCircleIcon, InboxIcon, LayoutDashboardIcon, LogOutIcon, SettingsIcon } from "lucide-react";
import { signOut } from "@/app/admin/actions";
import { cn } from "@/lib/utils";

export const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboardIcon, exact: true },
  { href: "/admin/properties", label: "Properties", icon: Building2Icon },
  { href: "/admin/inquiries", label: "Inquiries", icon: InboxIcon },
  { href: "/admin/faqs", label: "FAQs", icon: HelpCircleIcon },
  { href: "/admin/settings", label: "Settings", icon: SettingsIcon },
] as const;

export function AdminNavLinks({ newCount = 0 }: { newCount?: number }) {
  const pathname = usePathname();
  return <NavList pathname={pathname} newCount={newCount} />;
}

/** Same list without active state — the Suspense fallback while the pathname resolves. */
export function AdminNavLinksStatic({ newCount = 0 }: { newCount?: number }) {
  return <NavList pathname="" newCount={newCount} />;
}

function NavList({ pathname, newCount }: { pathname: string; newCount: number }) {
  return (
    <ul className="flex gap-1 overflow-x-auto lg:flex-col">
      {ADMIN_NAV.map(({ href, label, icon: Icon, ...rest }) => {
        const active = "exact" in rest ? pathname === href : pathname.startsWith(href);
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors",
                active ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-secondary",
              )}
            >
              <Icon className="size-4" strokeWidth={1.75} />
              {label}
              {href === "/admin/inquiries" && newCount > 0 && (
                <span className={cn("ml-auto rounded-full px-2 text-xs", active ? "bg-background/20" : "bg-accent text-accent-foreground")}>
                  {newCount}
                </span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function AdminFooterLinks() {
  return (
    <div className="flex gap-1 lg:flex-col">
      <Link href="/" target="_blank" className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-secondary">
        <ExternalLinkIcon className="size-4" strokeWidth={1.75} /> View site
      </Link>
      <form action={signOut}>
        <button type="submit" className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-secondary">
          <LogOutIcon className="size-4" strokeWidth={1.75} /> Sign out
        </button>
      </form>
    </div>
  );
}
