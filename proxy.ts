import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/**
 * Optimistic admin guard (PRD P0-6): refreshes the Supabase session cookie and sends signed-out
 * visitors to the login page. Pages and actions re-check admin rights on the server.
 */
export async function proxy(request: NextRequest) {
  const isLogin = request.nextUrl.pathname.startsWith("/admin/login");

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    // Development without Supabase: the panel runs read-only on seed data (see lib/supabase/env.ts).
    if (process.env.NODE_ENV !== "production" || isLogin) return NextResponse.next();
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && !isLogin) {
    const url = new URL("/admin/login", request.url);
    url.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  if (user && isLogin) return NextResponse.redirect(new URL("/admin", request.url));

  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
