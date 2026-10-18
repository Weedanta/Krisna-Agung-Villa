import "server-only";
import { seedInquiries } from "./seed";
import type { Inquiry } from "./types";

// In-memory inquiry store for development without Supabase. Resets on server restart.
const globalStore = globalThis as unknown as { __vkaInquiries?: Inquiry[] };
globalStore.__vkaInquiries ??= [...seedInquiries];

export const demoInquiries = {
  list(): Inquiry[] {
    return [...globalStore.__vkaInquiries!].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  add(inquiry: Inquiry) {
    globalStore.__vkaInquiries!.unshift(inquiry);
  },
  setStatus(id: string, status: Inquiry["status"]) {
    const found = globalStore.__vkaInquiries!.find((i) => i.id === id);
    if (found) found.status = status;
    return Boolean(found);
  },
};
