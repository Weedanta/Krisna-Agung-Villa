"use client";

import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";
import type Lenis from "lenis";
import { loadGsap } from "./use-motion";

/**
 * Inertial scrolling driven by GSAP's ticker so ScrollTrigger stays in sync. Off for reduced motion
 * and on /admin (where forms, tables and sticky chrome work better with native scrolling).
 * Lenis and GSAP are fetched once the browser is idle after load, so they never compete with the
 * first paint or hydration; until then the page scrolls natively.
 */
export function SmoothScroll() {
  return (
    <Suspense fallback={null}>
      <SmoothScrollInner />
    </Suspense>
  );
}

function SmoothScrollInner() {
  const pathname = usePathname();
  const disabled = pathname?.startsWith("/admin") ?? false;
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (disabled) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    let teardown: (() => void) | undefined;

    const start = async () => {
      const [{ default: LenisCtor }, { gsap, ScrollTrigger }] = await Promise.all([import("lenis"), loadGsap()]);
      if (cancelled) return;
      const lenis = new LenisCtor({ lerp: 0.1, smoothWheel: true, allowNestedScroll: true });
      lenisRef.current = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      // In-page anchors (#inquire, #legal...) glide instead of jumping.
      const onClick = (e: MouseEvent) => {
        const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
        if (!a || a.getAttribute("href") === "#") return;
        const target = document.querySelector(a.getAttribute("href")!);
        if (!target) return;
        e.preventDefault();
        lenis.scrollTo(target as HTMLElement, { offset: -96 });
        history.replaceState(null, "", a.getAttribute("href"));
      };
      document.addEventListener("click", onClick);

      teardown = () => {
        document.removeEventListener("click", onClick);
        gsap.ticker.remove(tick);
        lenis.destroy();
        lenisRef.current = null;
      };
    };

    const useIdle = typeof window.requestIdleCallback === "function";
    const handle = useIdle
      ? window.requestIdleCallback(() => void start(), { timeout: 3000 })
      : window.setTimeout(() => void start(), 1500);

    return () => {
      cancelled = true;
      if (useIdle) window.cancelIdleCallback(handle);
      else window.clearTimeout(handle);
      teardown?.();
    };
  }, [disabled]);

  // Recalculate scroll limits immediately when navigating between public routes.
  useEffect(() => {
    if (disabled) return;
    lenisRef.current?.resize();
  }, [pathname, disabled]);

  return null;
}
