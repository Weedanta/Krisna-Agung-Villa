import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/site/logo";

export default function NotFound() {
  return (
    <main className="grain flex min-h-svh flex-col items-center justify-center bg-secondary px-6 text-center">
      <Logo />
      <p className="mt-16 text-eyebrow text-primary">404</p>
      <h1 className="mt-4 text-h1 text-balance">This page has wandered off</h1>
      <p className="mt-4 max-w-md text-body text-muted-foreground">
        The property may have been sold or the link mistyped. Our current villas and land are one click away.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Button asChild size="xl">
          <Link href="/properties">Browse properties</Link>
        </Button>
        <Button asChild size="xl" variant="outline">
          <Link href="/contact">Ask us</Link>
        </Button>
      </div>
    </main>
  );
}
