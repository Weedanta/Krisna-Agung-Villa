"use client";

import { useEffect, type DependencyList, type RefObject } from "react";

type GsapModule = typeof import("@/lib/gsap");

let gsapModule: Promise<GsapModule> | null = null;

/** GSAP and its plugins live in their own chunk, fetched once and only when something needs to move. */
export function loadGsap() {
  gsapModule ??= import("@/lib/gsap");
  return gsapModule;
}

type MotionOptions = {
  /** Wait until the element is this close to the viewport before loading GSAP and splitting text. */
  rootMargin?: string;
  /** Start straight away instead of waiting for the element to approach the viewport. */
  eager?: boolean;
  enabled?: boolean;
};

/**
 * Runs a GSAP setup for `ref` without putting GSAP on the critical path. Below-the-fold effects
 * start only as they approach the viewport, which keeps text splitting and ScrollTrigger
 * measurement out of the first load. Everything created in `setup` is reverted on cleanup;
 * `setup` may also return its own cleanup.
 */
export function useMotion<T extends Element>(
  ref: RefObject<T | null>,
  setup: (m: GsapModule, el: T) => void | (() => void),
  deps: DependencyList = [],
  { rootMargin = "50% 0px", eager = false, enabled = true }: MotionOptions = {},
) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    let cancelled = false;
    let ctx: { revert(): void } | undefined;

    const start = () =>
      loadGsap().then((m) => {
        if (cancelled) return;
        ctx = m.gsap.context(() => setup(m, el), el);
      });

    if (eager || typeof IntersectionObserver === "undefined") {
      void start();
      return () => {
        cancelled = true;
        ctx?.revert();
      };
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        void start();
      },
      { rootMargin },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
      ctx?.revert();
    };
    // `setup` is recreated each render; callers list what should re-run it in `deps`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, eager, rootMargin, ...deps]);
}
