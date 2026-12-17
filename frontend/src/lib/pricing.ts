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
   * Build-time fallback for the plan's checkout: a Dodo product ID ("pdt_…", checkout created by
   * our backend) or a full Dodo payment link. The runtime value wins; see checkoutTarget.
   */
  checkoutUrl: string;
};

export const plans: readonly Plan[] = [
  { id: "start", price: 39, billing: "monthly", featured: false, checkoutUrl: site.checkout.start },
  { id: "grow", price: 79, billing: "monthly", featured: true, checkoutUrl: site.checkout.grow },
  { id: "lead", price: 149, billing: "monthly", featured: false, checkoutUrl: site.checkout.lead },
];

export const currency = "EUR";

/** The page every "Get started" button opens; it redirects to the plan's checkout (app/pay). */
export function payHref(plan: Plan, locale: string): string {
  return `/pay/${plan.id}?locale=${locale}`;
}

/**
 * The plan's checkout link as configured right now. Read at request time with a computed name so
 * Next.js doesn't inline it at build: DODO_CHECKOUT_<PLAN> or NEXT_PUBLIC_DODO_CHECKOUT_<PLAN>,
 * then the value the image was built with. Surrounding quotes and a missing "https://" are forgiven.
 */
export function checkoutValue(plan: Plan): string {
  const key = plan.id.toUpperCase();
  const env = process.env;
  const raw =
    env[`DODO_CHECKOUT_${key}`] || env[`NEXT_PUBLIC_DODO_CHECKOUT_${key}`] || plan.checkoutUrl;
  const v = (raw ?? "").trim().replace(/^["']|["']$/g, "").trim();
  if (v.startsWith("pdt_") || /^https:\/\//i.test(v)) return v;
  if (/^http:\/\//i.test(v)) return v.replace(/^http:/i, "https:");
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+\//i.test(v)) return `https://${v}`; // "checkout.dodopayments.com/…"
  return "";
}

/** Where to send the visitor to pay. */
export function checkoutTarget(plan: Plan, locale: string): string {
  const v = checkoutValue(plan);
  if (v.startsWith("https://")) return v;
  // A product ID, or nothing set here: the backend holds the plan's product ID
  // (DODO_PRODUCT_<PLAN> / NEXT_PUBLIC_DODO_CHECKOUT_<PLAN> on its own service) and redirects to Dodo.
  return `${site.apiUrl}/checkout/${plan.id}?locale=${locale}`;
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
