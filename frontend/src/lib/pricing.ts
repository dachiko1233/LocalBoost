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
  /**
   * NEXT_PUBLIC_DODO_CHECKOUT_<PLAN>: a Dodo product ID ("pdt_…", checkout created by our backend)
   * or a full Dodo payment link. Empty: "Get started" opens WhatsApp instead.
   */
  checkoutUrl: string;
};

export const plans: readonly Plan[] = [
  { id: "start", price: 39, billing: "monthly", featured: false, checkoutUrl: site.checkout.start },
  { id: "grow", price: 79, billing: "monthly", featured: true, checkoutUrl: site.checkout.grow },
  { id: "lead", price: 149, billing: "monthly", featured: false, checkoutUrl: site.checkout.lead },
];

export const currency = "EUR";

/** Where "Get started" sends the visitor to pay, or "" when the plan has no checkout. */
export function checkoutHref(plan: Plan, locale: string): string {
  const v = plan.checkoutUrl;
  if (v.startsWith("https://")) return v;
  // The backend turns the product ID into a Dodo checkout session and redirects to it.
  if (v.startsWith("pdt_")) return `${site.apiUrl}/checkout/${plan.id}?locale=${locale}`;
  return "";
}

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
