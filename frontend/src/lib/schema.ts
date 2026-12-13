// schema.org builders. Everything here comes from config or translations, never hard-coded copy.
import { cities } from "@/content/landing";
import type { Locale } from "@/i18n/routing";
import { currency, plans } from "./pricing";
import { absoluteUrl, localePath } from "./seo";
import { site } from "./site";

export const businessId = absoluteUrl("/#business");
// One Person node for the founder, shared by the business schema and every Article author.
export const founderId = absoluteUrl("/#founder");

type PlanText = { name: string; description: string };

export function professionalService(opts: {
  locale: Locale;
  description: string;
  planText: (id: string) => PlanText;
  founder: string;
}) {
  const priced = plans.filter((p) => p.price !== null);
  const prices = priced.map((p) => p.price as number);
  const pricingUrl = absoluteUrl(`${localePath(opts.locale)}#pricing`);

  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": businessId,
    name: site.name,
    url: absoluteUrl(localePath(opts.locale)),
    description: opts.description,
    image: absoluteUrl(`${localePath(opts.locale)}/opengraph-image`),
    logo: absoluteUrl("/icon.svg"),
    ...(site.whatsappNumber ? { telephone: `+${site.whatsappNumber}` } : {}),
    ...(prices.length
      ? { priceRange: `€${Math.min(...prices)}–€${Math.max(...prices)} / month` }
      : {}),
    availableLanguage: ["en", "el", "ru"],
    founder: { "@type": "Person", "@id": founderId, name: opts.founder },
    areaServed: cities.map((c) => ({
      "@type": "City",
      name: c.name.en,
      containedInPlace: { "@type": "Country", name: "Cyprus" },
    })),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Plans",
      itemListElement: priced.map((p) => {
        const text = opts.planText(p.id);
        return {
          "@type": "Offer",
          name: text.name,
          description: text.description,
          url: pricingUrl,
          price: p.price,
          priceCurrency: currency,
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            price: p.price,
            priceCurrency: currency,
            ...(p.billing === "monthly"
              ? {
                  unitCode: "MON",
                  referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitCode: "MON" },
                }
              : {}),
          },
          itemOffered: { "@type": "Service", name: text.name, provider: { "@id": businessId } },
        };
      }),
    },
  };
}

export function faqPage(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: { "@type": "Answer", text: i.a },
    })),
  };
}

/** Crumbs are [name, locale-prefixed path]; the last one is the current page. */
export function breadcrumbList(crumbs: [string, string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: absoluteUrl(path),
    })),
  };
}

export function article(opts: {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  published: string;
  updated?: string;
  author: string;
}) {
  const url = absoluteUrl(localePath(opts.locale, opts.path));
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: opts.title,
    description: opts.description,
    inLanguage: opts.locale,
    datePublished: opts.published,
    dateModified: opts.updated ?? opts.published,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
    image: `${url}/opengraph-image`,
    author: {
      "@type": "Person",
      "@id": founderId,
      name: opts.author,
      url: absoluteUrl(`${localePath(opts.locale)}#about`),
    },
    // Same type as the homepage's #business node (it was "Organization", which conflicted).
    // Name and url stay inline because search engines don't resolve @id across pages.
    publisher: {
      "@type": "ProfessionalService",
      "@id": businessId,
      name: site.name,
      url: absoluteUrl("/"),
    },
  };
}

/** A Service offered on a city or industry landing page, provided by the business. */
export function service(opts: {
  locale: Locale;
  path: string;
  name: string;
  description: string;
  /** English city names; defaults to every city served. */
  areaServed?: string[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${absoluteUrl(localePath(opts.locale, opts.path))}#service`,
    name: opts.name,
    description: opts.description,
    url: absoluteUrl(localePath(opts.locale, opts.path)),
    inLanguage: opts.locale,
    provider: {
      "@type": "ProfessionalService",
      "@id": businessId,
      name: site.name,
      url: absoluteUrl("/"),
    },
    areaServed: (opts.areaServed ?? cities.map((c) => c.name.en)).map((name) => ({
      "@type": "City",
      name,
      containedInPlace: { "@type": "Country", name: "Cyprus" },
    })),
  };
}
