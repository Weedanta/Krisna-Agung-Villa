import type { FxRates } from "./types";

export const CURRENCIES = ["IDR", "EUR", "USD", "AUD"] as const;
export type Currency = (typeof CURRENCIES)[number];

export function isCurrency(value: unknown): value is Currency {
  return typeof value === "string" && (CURRENCIES as readonly string[]).includes(value);
}

/** Converts an IDR amount and rounds it to a figure that reads naturally in a price tag. */
export function convertFromIdr(amountIdr: number, currency: Currency, rates: FxRates): number {
  if (currency === "IDR") return amountIdr;
  const value = amountIdr * rates[currency];
  if (value >= 100_000) return Math.round(value / 1000) * 1000;
  if (value >= 1000) return Math.round(value / 10) * 10;
  return Math.round(value);
}

const idrFormatter = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });
const foreignFormatters: Record<Exclude<Currency, "IDR">, Intl.NumberFormat> = {
  EUR: new Intl.NumberFormat("en-US", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }),
  USD: new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }),
  AUD: new Intl.NumberFormat("en-US", { style: "currency", currency: "AUD", maximumFractionDigits: 0 }),
};

export function formatPrice(amount: number, currency: Currency): string {
  if (currency === "IDR") return `IDR ${idrFormatter.format(amount)}`;
  return foreignFormatters[currency].format(amount);
}

/** Compact IDR for cards and filters, e.g. "IDR 6.5 bn". */
export function formatIdrShort(amountIdr: number): string {
  if (amountIdr >= 1_000_000_000) {
    const bn = Math.round(amountIdr / 100_000_000) / 10;
    return `IDR ${bn} bn`;
  }
  if (amountIdr >= 1_000_000) return `IDR ${Math.round(amountIdr / 1_000_000)} m`;
  return `IDR ${idrFormatter.format(amountIdr)}`;
}

export const PRICE_PERIOD_SUFFIX = { total: "", per_month: " / month", per_year: " / year" } as const;
