// Single source of truth for brand config. Rename the product here.

/** The only origin production may use; `next build` fails if NEXT_PUBLIC_SITE_URL differs. */
export const productionSiteUrl = "https://rankinglocal.co";

/** Trimmed, without trailing slash, so "https://x.co/" and "https://x.co" compare equal. */
export function normalizeSiteUrl(raw: string | undefined): string {
  return (raw ?? "").trim().replace(/\/+$/, "");
}

export const site = {
  name: "RankingLocal",
  // Every absolute URL (canonical, hreflang, OG/Twitter, sitemap, robots, JSON-LD, llms.txt) derives
  // from this. NEXT_PUBLIC_* is inlined at build time, so it must be right when the image is built.
  url: normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL) || "http://localhost:3000",
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api/v1",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim() ?? "",
  // Dodo Payments checkout links, one per subscription product (Dashboard → Products → Share / Payment link).
  checkout: {
    start: process.env.NEXT_PUBLIC_DODO_CHECKOUT_START?.trim() ?? "",
    grow: process.env.NEXT_PUBLIC_DODO_CHECKOUT_GROW?.trim() ?? "",
    lead: process.env.NEXT_PUBLIC_DODO_CHECKOUT_LEAD?.trim() ?? "",
  },
} as const;
