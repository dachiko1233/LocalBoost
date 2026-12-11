import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { allPostParams, getPostMeta } from "@/lib/blog";
import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Article";
export const dynamicParams = false;

export function generateStaticParams() {
  return allPostParams();
}

export default async function Image({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const [meta, t] = await Promise.all([
    getPostMeta(slug, locale as Locale),
    getTranslations({ locale, namespace: "blog" }),
  ]);
  return ogImage({ eyebrow: t("title"), title: meta?.title ?? "" });
}
