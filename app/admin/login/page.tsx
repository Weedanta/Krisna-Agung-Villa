import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { Logo } from "@/components/site/logo";
import { LoginForm } from "@/components/admin/login-form";
import { isDemoMode, isSupabaseConfigured } from "@/lib/supabase/env";
import { photo, PHOTOS } from "@/lib/seed";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col justify-center px-6 py-16 sm:px-12 lg:px-20">
        <Logo />
        <h1 className="mt-16 text-h1">Team sign in</h1>
        <p className="mt-3 text-muted-foreground">Manage listings, answer inquiries and keep the site up to date.</p>

        {!isSupabaseConfigured && (
          <div className="mt-8 rounded-lg border border-warning/40 bg-warning/10 p-4 text-sm">
            {isDemoMode ? (
              <>
                Supabase isn&apos;t connected, so the panel runs in <strong>demo mode</strong> with sample data.{" "}
                <a href="/admin" className="font-semibold text-primary underline underline-offset-4">
                  Open the demo panel
                </a>
              </>
            ) : (
              "Supabase isn't configured. Add the keys from .env.example to enable sign-in."
            )}
          </div>
        )}

        <div className="mt-10 max-w-sm">
          <Suspense fallback={<LoginForm next="" />}>
            <NextParam searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
      <div className="relative hidden lg:block">
        <Image src={photo(PHOTOS.timberLodgePool, 1600)} alt="" fill sizes="50vw" className="object-cover" priority />
      </div>
    </div>
  );
}

async function NextParam({ searchParams }: Pick<PageProps<"/admin/login">, "searchParams">) {
  const { next } = await searchParams;
  return <LoginForm next={typeof next === "string" ? next : ""} />;
}
