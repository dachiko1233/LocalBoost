import { getTranslations } from "next-intl/server";
import { cities, getCity } from "@/content/landing";
import { routing, type Locale } from "@/i18n/routing";
import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "City";
export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => cities.map((c) => ({ locale, slug: c.slug })));
}

export default async function Image({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const city = getCity(slug)!;
  const l = locale as Locale;
  const t = await getTranslations({ locale, namespace: "landing" });
  return ogImage({
    eyebrow: t("cityEyebrow", { city: city.name[l] }),
    title: t("cityH1", { in: city.in[l] }),
  });
}
