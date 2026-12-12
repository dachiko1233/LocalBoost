// Subscription plans. Edit amounts here; texts live in messages/{locale}.json under "pricing.plans".
// Use price: null to show "On request". Prices are shown in this currency to every visitor.
// The real charge is whatever the product costs in Dodo Payments — keep the two in sync.
import { site } from "./site";

export type PlanId = "start" | "grow" | "lead";

export type Plan = {
  id: PlanId;
  price: number | null;
  billing: "once" | "monthly";
  featured: boolean;
  /** Dodo Payments checkout link for this plan; empty hides the Subscribe button. */
  checkoutUrl: string;
};

export const plans: readonly Plan[] = [
  { id: "start", price: 39, billing: "monthly", featured: false, checkoutUrl: site.checkout.start },
  { id: "grow", price: 79, billing: "monthly", featured: true, checkoutUrl: site.checkout.grow },
  { id: "lead", price: 149, billing: "monthly", featured: false, checkoutUrl: site.checkout.lead },
];

export const currency = "EUR";

/** Lowest plan price, formatted for the locale ("€39"), or "" when no price is set. */
export function fromPrice(locale: string): string {
  const prices = plans.map((p) => p.price).filter((p): p is number => p !== null);
  if (!prices.length) return "";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(Math.min(...prices));
}
