"use client";

import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

const fmt = (tz?: string) => new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: tz }).format(new Date());

// Snapshot is a plain string, so it only changes (and re-renders) when the minute does.
function snapshot() {
  const bali = fmt("Asia/Makassar");
  const mine = fmt();
  const hour = Number(bali.slice(0, 2));
  return `${bali}|${mine}|${hour >= 8 && hour < 20 ? "1" : "0"}`;
}

function subscribe(cb: () => void) {
  const id = setInterval(cb, 30_000);
  return () => clearInterval(id);
}

/** "It's 14:05 in Bali (09:05 for you). We're online now." Helps visitors abroad know when we answer (Q13). */
export function LocalTime({ className }: { className?: string }) {
  const value = useSyncExternalStore(subscribe, snapshot, () => "");
  if (!value) return null;
  const [bali, mine, open] = value.split("|");
  const online = open === "1";

  return (
    <p className={cn("mt-2 flex items-center gap-2 text-sm text-muted-foreground", className)}>
      <span aria-hidden="true" className={cn("size-1.5 shrink-0 rounded-full", online ? "bg-success" : "bg-muted-foreground/50")} />
      <span>
        It&apos;s {bali} in Bali{bali !== mine ? ` (${mine} for you)` : ""}. {online ? "We're online now." : "We'll reply from 08:00."}
      </span>
    </p>
  );
}
