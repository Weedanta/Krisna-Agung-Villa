import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { ArrowRightIcon } from "lucide-react";
import { Logo } from "@/components/site/logo";
import { Button } from "@/components/ui/button";
import { LoginForm } from "@/components/admin/login-form";
import { isDemoMode, isSupabaseConfigured } from "@/lib/supabase/env";
import { photo, PHOTOS } from "@/lib/seed";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="flex flex-col px-5 py-6 sm:px-10 lg:px-16 lg:py-10 xl:px-20">
        <div className="flex items-baseline gap-2">
          <Logo />
          <span className="text-label">Admin</span>
        </div>

        <div className="my-auto w-full max-w-sm animate-rise py-14 [animation-duration:900ms]">
          <h1 className="text-[2.5rem] leading-[1.02] font-light tracking-[-0.04em] md:text-[3rem]">Sign in</h1>
          <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted-foreground">Listings, inquiries and site text in one place.</p>

          {!isSupabaseConfigured && (
            <div role="note" className="mt-8 rounded-lg border border-warning/30 bg-warning/[0.06] p-4 text-sm leading-relaxed">
              {isDemoMode ? (
                <>
                  <p className="font-medium">Demo mode</p>
                  <p className="mt-1 text-foreground/80">Supabase isn&apos;t connected, so the panel runs with sample data. You don&apos;t need to sign in.</p>
                  <Button asChild size="lg" className="mt-4 h-11 px-4">
                    <a href="/admin">
                      Open the demo panel <ArrowRightIcon />
                    </a>
                  </Button>
                </>
              ) : (
                <p>Supabase isn&apos;t configured. Add the keys from .env.example to enable sign-in.</p>
              )}
            </div>
          )}

          <div className="mt-10">
            <Suspense fallback={<LoginForm next="" />}>
              <NextParam searchParams={searchParams} />
            </Suspense>
          </div>
        </div>

        <p className="text-label">Krisna Agung villas, North Bali</p>
      </div>

      <div className="relative hidden overflow-hidden bg-surface-dark lg:block">
        <Image src={photo(PHOTOS.timberLodgePool, 1800)} alt="" fill sizes="58vw" className="animate-kenburns object-cover" priority />
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(120%_80%_at_0%_100%,rgb(22_20_18/0.55),transparent_60%)]" />
        <p className="absolute bottom-10 left-10 max-w-md text-[1.75rem] leading-[1.15] font-light tracking-[-0.03em] text-background xl:text-[2.125rem]">
          Answer every buyer question before they ask it.
        </p>
      </div>
    </div>
  );
}

async function NextParam({ searchParams }: Pick<PageProps<"/admin/login">, "searchParams">) {
  const { next } = await searchParams;
  return <LoginForm next={typeof next === "string" ? next : ""} />;
}
