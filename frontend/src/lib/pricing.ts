// Package prices. Edit amounts here; texts live in messages/{locale}.json under "pricing.plans".
// Amounts set from the owner's intake (2026-11-17, "Low" band). Use null to show "€[PRICE]".

export type PlanId = "start" | "grow" | "lead";

export type Plan = {
  id: PlanId;
  price: number | null;
  billing: "once" | "monthly";
  featured: boolean;
};

export const plans: readonly Plan[] = [
  { id: "start", price: 99, billing: "once", featured: false },
  { id: "grow", price: 79, billing: "monthly", featured: true },
  { id: "lead", price: 149, billing: "monthly", featured: false },
];

export const currency = "EUR";
