"use client";

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import { CURRENCIES, convertFromIdr, formatPrice, isCurrency, PRICE_PERIOD_SUFFIX, type Currency } from "@/lib/currency";
import type { FxRates, PricePeriod } from "@/lib/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "vka-currency";
const CHANGE_EVENT = "vka-currency-change";
export const DEFAULT_CURRENCY: Currency = "EUR";

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function readCurrency(): Currency {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return isCurrency(stored) ? stored : DEFAULT_CURRENCY;
  } catch {
    return DEFAULT_CURRENCY;
  }
}

function writeCurrency(currency: Currency) {
  try {
    window.localStorage.setItem(STORAGE_KEY, currency);
  } catch {
    // Private mode: the choice simply won't persist.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

const RatesContext = createContext<FxRates | null>(null);

export function CurrencyProvider({ rates, children }: { rates: FxRates; children: ReactNode }) {
  return <RatesContext.Provider value={rates}>{children}</RatesContext.Provider>;
}

/** Visitor's display currency. Server render uses the default; the stored choice applies after hydration. */
export function useCurrency(): [Currency, (c: Currency) => void] {
  const currency = useSyncExternalStore(subscribe, readCurrency, () => DEFAULT_CURRENCY);
  return [currency, writeCurrency];
}

function useRates(): FxRates {
  const rates = useContext(RatesContext);
  if (!rates) throw new Error("Price must be rendered inside <CurrencyProvider>");
  return rates;
}

export function CurrencySwitcher({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  const [currency, setCurrency] = useCurrency();
  return (
    <Select value={currency} onValueChange={(v) => isCurrency(v) && setCurrency(v)}>
      <SelectTrigger
        aria-label="Display currency"
        size="sm"
        className={cn(
          "h-9 w-[86px] border-transparent bg-transparent text-xs font-semibold tracking-wider shadow-none",
          tone === "light" ? "text-background hover:bg-background/10 [&_svg]:text-background!" : "hover:bg-secondary",
          className,
        )}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end">
        {CURRENCIES.map((c) => (
          <SelectItem key={c} value={c}>
            {c}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

type PriceProps = {
  idr: number | null;
  period?: PricePeriod;
  size?: "card" | "large";
  className?: string;
};

/**
 * IDR is always the source of truth (PRD P0-2). A foreign-currency estimate is shown underneath,
 * labelled as approximate with the rate date.
 */
export function Price({ idr, period = "total", size = "card", className }: PriceProps) {
  const [currency] = useCurrency();
  const rates = useRates();

  if (idr === null) {
    return (
      <p className={cn("text-foreground", size === "large" ? "text-price" : "text-lg tracking-[-0.01em]", className)}>
        Price on request
      </p>
    );
  }

  const suffix = PRICE_PERIOD_SUFFIX[period];
  const showEstimate = currency !== "IDR";

  return (
    <div className={className}>
      <p className={cn("text-foreground", size === "large" ? "text-price" : "text-lg tracking-[-0.01em] tabular-nums")}>
        {formatPrice(idr, "IDR")}
        {suffix && <span className="ml-0.5 text-sm tracking-normal text-muted-foreground">{suffix}</span>}
      </p>
      {showEstimate && (
        <Tooltip>
          <TooltipTrigger asChild>
            <p
              tabIndex={0}
              className={cn(
                "relative z-10 w-fit cursor-help text-muted-foreground tabular-nums decoration-dotted underline-offset-4 hover:underline",
                size === "large" ? "mt-1 text-base" : "text-sm",
              )}
            >
              ≈ {formatPrice(convertFromIdr(idr, currency, rates), currency)}
              {suffix}
            </p>
          </TooltipTrigger>
          <TooltipContent>Estimate at the rate of {rates.updatedAt}. The price is set in IDR.</TooltipContent>
        </Tooltip>
      )}
    </div>
  );
}
