import type { MetadataRoute } from "next";
import { cities, industries } from "@/content/landing";
import { routing } from "@/i18n/routing";
import { allPostParams, getPostLocales, getPostMeta } from "@/lib/blog";
import { absoluteUrl, languageAlternates, localePath } from "@/lib/seo";

type Page = { path: string; locales?: readonly string[]; lastModified?: string; priority: number };

function entries({
  path,
  locales = routing.locales,
  lastModified,
  priority,
}: Page): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(
    Object.entries(languageAlternates(path, locales)).map(([k, v]) => [k, absoluteUrl(v)]),
  );
  return locales.map((l) => ({
    url: absoluteUrl(localePath(l, path)),
    ...(lastModified ? { lastModified } : {}),
    priority,
    alternates: { languages },
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: Page[] = [
    { path: "/", priority: 1 },
    { path: "/blog", priority: 0.6 },
    { path: "/privacy", priority: 0.2 },
    { path: "/terms", priority: 0.2 },
    ...cities.map((c) => ({ path: `/cities/${c.slug}`, priority: 0.8 })),
    ...industries.map((i) => ({ path: `/industries/${i.slug}`, priority: 0.8 })),
  ];

  const slugs = [...new Set((await allPostParams()).map((p) => p.slug))];
  for (const slug of slugs) {
    const locales = await getPostLocales(slug);
    const metas = await Promise.all(locales.map((l) => getPostMeta(slug, l)));
    const lastModified = metas
      .map((m) => m?.updated ?? m?.date ?? "")
      .sort()
      .at(-1);
    pages.push({ path: `/blog/${slug}`, locales, lastModified, priority: 0.7 });
  }

  return pages.flatMap(entries);
}
