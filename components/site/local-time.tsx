"use client";

import { useEffect, useState } from "react";

/** "It's 14:05 in Bali (09:05 for you)" — helps visitors abroad know when we answer (Q13). */
export function LocalTime() {
  const [text, setText] = useState<string | null>(null);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const fmt = (tz?: string) => new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: tz }).format(now);
      const bali = fmt("Asia/Makassar");
      const mine = fmt();
      const baliHour = Number(bali.slice(0, 2));
      const open = baliHour >= 8 && baliHour < 20;
      setText(`It's ${bali} in Bali${bali !== mine ? ` (${mine} for you)` : ""} — ${open ? "we're online now" : "we'll reply from 08:00"}.`);
    };
    update();
    const id = setInterval(update, 60_000);
    return () => clearInterval(id);
  }, []);

  if (!text) return null;
  return <p className="mt-1 text-xs text-primary">{text}</p>;
}
