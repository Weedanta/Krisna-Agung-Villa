"use client";

import type { ComponentProps } from "react";
import { ASK_EVENT, type AskDetail } from "@/components/site/ask";

/**
 * Anchor to the inquiry form that also switches it to "Schedule a viewing" with a short
 * pre-filled message. Works with `<Button asChild>`. Without JS it is a plain in-page link.
 */
export function ViewingCta({ propertyTitle, onClick, ...props }: ComponentProps<"a"> & { propertyTitle?: string }) {
  return (
    <a
      href="#inquire"
      {...props}
      onClick={(e) => {
        onClick?.(e);
        if (!propertyTitle) return;
        window.dispatchEvent(
          new CustomEvent<AskDetail>(ASK_EVENT, {
            detail: { intent: "viewing", message: `I'd like to arrange a private site visit to see ${propertyTitle}.` },
          }),
        );
      }}
    />
  );
}
