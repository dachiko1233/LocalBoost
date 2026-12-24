import type { Metadata } from "next";
import { routing, type Locale } from "@/i18n/routing";
import { site } from "./site";

/** OpenGraph locale codes for our UI locales. */
const ogLocale: Record<Locale, string> = { en: "en_GB", el: "el_GR", ru: "ru_RU" };

/** "/en" + "/blog" → "/en/blog"; "/" stays the locale root. */
export function localePath(locale: string, path = "/"): string {
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

export function absoluteUrl(path: string): string {
  return new URL(path, site.url).toString();
}

/** hreflang map for a path that exists in `locales`, plus x-default (English, or the first one). */
export function languageAlternates(path: string, locales: readonly string[] = routing.locales) {
  const languages: Record<string, string> = {};
  for (const l of locales) languages[l] = localePath(l, path);
  const fallback = locales.includes(routing.defaultLocale) ? routing.defaultLocale : locales[0];
  if (fallback) languages["x-default"] = localePath(fallback, path);
  return languages;
}

type PageMeta = {
  locale: string;
  /** Locale-less path, e.g. "/" or "/blog/my-post". */
  path: string;
  title: string;
  description: string;
  /** Locales this page exists in (defaults to all). */
  locales?: readonly string[];
  /** Use the title as-is instead of the "%s · Brand" template. */
  absoluteTitle?: boolean;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  /** Keep the page out of search results (links on it are still followed). */
  noindex?: boolean;
};

/** Title, description, canonical, hreflang and OpenGraph/Twitter tags for one localized page. */
export function pageMetadata(p: PageMeta): Metadata {
  const url = localePath(p.locale, p.path);
  const locales = p.locales ?? routing.locales;
  return {
    title: p.absoluteTitle ? { absolute: p.title } : p.title,
    description: p.description,
    ...(p.noindex ? { robots: { index: false, follow: true } } : {}),
    alternates: { canonical: url, languages: languageAlternates(p.path, locales) },
    openGraph: {
      type: p.type ?? "website",
      siteName: site.name,
      url,
      title: p.title,
      description: p.description,
      locale: ogLocale[p.locale as Locale] ?? ogLocale.en,
      alternateLocale: locales.filter((l) => l !== p.locale).map((l) => ogLocale[l as Locale]),
      ...(p.type === "article"
        ? { publishedTime: p.publishedTime, modifiedTime: p.modifiedTime ?? p.publishedTime }
        : {}),
    },
    twitter: { card: "summary_large_image", title: p.title, description: p.description },
  };
}
