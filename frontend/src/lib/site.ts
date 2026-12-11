// Single source of truth for brand config. Rename the product here.
export const site = {
  name: "RankingLocal",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api/v1",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim() ?? "",
  // Dodo Payments checkout links, one per subscription product (Dashboard → Products → Share / Payment link).
  checkout: {
    start: process.env.NEXT_PUBLIC_DODO_CHECKOUT_START?.trim() ?? "",
    grow: process.env.NEXT_PUBLIC_DODO_CHECKOUT_GROW?.trim() ?? "",
    lead: process.env.NEXT_PUBLIC_DODO_CHECKOUT_LEAD?.trim() ?? "",
  },
} as const;
