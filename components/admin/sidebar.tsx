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

/** Same list without active state, used as the Suspense fallback while the pathname resolves. */
export function AdminNavLinksStatic({ newCount = 0 }: { newCount?: number }) {
  return <NavList pathname="" newCount={newCount} />;
}

function NavList({ pathname, newCount }: { pathname: string; newCount: number }) {
  return (
    <ul className="-mx-1 flex gap-1 overflow-x-auto px-1 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden">
      {ADMIN_NAV.map(({ href, label, icon: Icon, ...rest }) => {
        const active = "exact" in rest ? pathname === href : pathname.startsWith(href);
        return (
          <li key={href} className="shrink-0">
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group relative flex h-11 items-center gap-3 rounded-md px-3 text-sm whitespace-nowrap transition-colors duration-300 lg:h-10",
                active ? "bg-secondary font-medium text-foreground" : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
              )}
            >
              <Icon className={cn("size-4 transition-colors", active ? "text-foreground" : "text-muted-foreground group-hover:text-foreground")} strokeWidth={1.5} />
              {label}
              {href === "/admin/inquiries" && newCount > 0 && (
                <span className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[0.6875rem] font-medium text-accent-foreground tabular-nums">
                  {newCount}
                  <span className="sr-only"> new</span>
                </span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** "View site" and "Sign out". `compact` renders icon-only buttons for the mobile top bar. */
export function AdminFooterLinks({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <div className="flex items-center gap-1">
        <Link
          href="/"
          target="_blank"
          aria-label="View site (opens in a new tab)"
          className="grid size-11 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <ExternalLinkIcon className="size-[1.125rem]" strokeWidth={1.5} />
        </Link>
        <form action={signOut}>
          <button
            type="submit"
            aria-label="Sign out"
            className="grid size-11 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <LogOutIcon className="size-[1.125rem]" strokeWidth={1.5} />
          </button>
        </form>
      </div>
    );
  }
  return (
    <div className="grid gap-0.5">
      <Link
        href="/"
        target="_blank"
        className="flex h-10 items-center gap-3 rounded-md px-3 text-sm text-muted-foreground transition-colors hover:bg-secondary/60 hover:text-foreground"
      >
        <ExternalLinkIcon className="size-4" strokeWidth={1.5} /> View site
      </Link>
      <form action={signOut}>
        <button
          type="submit"
          className="flex h-10 w-full items-center gap-3 rounded-md px-3 text-sm text-muted-foreground transition-colors hover:bg-secondary/60 hover:text-foreground"
        >
          <LogOutIcon className="size-4" strokeWidth={1.5} /> Sign out
        </button>
      </form>
    </div>
  );
}
