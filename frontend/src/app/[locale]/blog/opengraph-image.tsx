import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const contentType = ogContentType;
export const alt = "Blog";

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "blog" });
  return ogImage({ eyebrow: t("title"), title: t("intro") });
}
