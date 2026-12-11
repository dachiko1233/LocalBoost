// Localized MDX posts: content/blog/<slug>/<locale>.mdx. A post shows up only in the locales it
// has a file for, and hreflang lists only those. Frontmatter: title, description, date, updated?, author.
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { evaluate } from "@mdx-js/mdx";
import matter from "gray-matter";
import type { ComponentType } from "react";
import { cache } from "react";
import * as runtime from "react/jsx-runtime";
import { routing, type Locale } from "@/i18n/routing";

const root = join(process.cwd(), "content", "blog");

export type PostMeta = {
  slug: string;
  locale: Locale;
  title: string;
  description: string;
  date: string;
  updated?: string;
  author: string;
  readingMinutes: number;
};

type Frontmatter = Omit<PostMeta, "slug" | "locale" | "readingMinutes">;

const isoDate = (v: unknown) => (v instanceof Date ? v.toISOString().slice(0, 10) : String(v));

const readSource = cache(async (slug: string, locale: string) => {
  try {
    return await readFile(join(root, slug, `${locale}.mdx`), "utf8");
  } catch {
    return null;
  }
});

function parse(slug: string, locale: Locale, source: string) {
  const { data, content } = matter(source);
  const fm = data as Frontmatter;
  for (const key of ["title", "description", "date", "author"] as const) {
    if (!fm[key]) throw new Error(`content/blog/${slug}/${locale}.mdx: missing "${key}"`);
  }
  const words = content.split(/\s+/).filter(Boolean).length;
  const meta: PostMeta = {
    slug,
    locale,
    title: fm.title,
    description: fm.description,
    date: isoDate(fm.date),
    ...(fm.updated ? { updated: isoDate(fm.updated) } : {}),
    author: fm.author,
    readingMinutes: Math.max(1, Math.round(words / 200)),
  };
  return { meta, content };
}

export const getSlugs = cache(async () => {
  const entries = await readdir(root, { withFileTypes: true });
  return entries.filter((e) => e.isDirectory()).map((e) => e.name);
});

/** Locales a post is written in. */
export const getPostLocales = cache(async (slug: string) => {
  const out: Locale[] = [];
  for (const l of routing.locales) if (await readSource(slug, l)) out.push(l);
  return out;
});

export const getPostMeta = cache(async (slug: string, locale: Locale) => {
  const src = await readSource(slug, locale);
  return src ? parse(slug, locale, src).meta : null;
});

/** Newest first. */
export const listPosts = cache(async (locale: Locale) => {
  const metas = await Promise.all((await getSlugs()).map((s) => getPostMeta(s, locale)));
  return metas
    .filter((m): m is PostMeta => m !== null)
    .sort((a, b) => b.date.localeCompare(a.date));
});

export const getPost = cache(async (slug: string, locale: Locale) => {
  const src = await readSource(slug, locale);
  if (!src) return null;
  const { meta, content } = parse(slug, locale, src);
  const { default: Content } = await evaluate(content, { ...runtime, baseUrl: import.meta.url });
  return { meta, Content: Content as ComponentType<{ components?: object }> };
});

/** Every (locale, slug) pair that exists, for static params and the sitemap. */
export const allPostParams = cache(async () => {
  const out: { locale: Locale; slug: string }[] = [];
  for (const slug of await getSlugs()) {
    for (const locale of await getPostLocales(slug)) out.push({ locale, slug });
  }
  return out;
});
