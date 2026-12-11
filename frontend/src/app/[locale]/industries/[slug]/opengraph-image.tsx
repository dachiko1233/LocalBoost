import { getTranslations } from "next-intl/server";
import { getIndustry, industries } from "@/content/landing";
import { routing, type Locale } from "@/i18n/routing";
import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Industry";
export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => industries.map((i) => ({ locale, slug: i.slug })));
}

export default async function Image({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const industry = getIndustry(slug)!;
  const l = locale as Locale;
  const t = await getTranslations({ locale, namespace: "landing" });
  return ogImage({
    eyebrow: t("industryEyebrow"),
    title: t("industryH1", { for: industry.for[l] }),
  });
}
