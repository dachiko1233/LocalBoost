import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { JsonLd } from "@/components/json-ld";
import { LandingPage } from "@/components/landing/landing-page";
import { getIndustry, industries } from "@/content/landing";
import { routing, type Locale } from "@/i18n/routing";
import { fromPrice } from "@/lib/pricing";
import { service } from "@/lib/schema";
import { localePath, pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => industries.map((i) => ({ locale, slug: i.slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const industry = getIndustry(slug);
  if (!industry) return {};
  const l = locale as Locale;
  const t = await getTranslations({ locale, namespace: "landing" });
  return pageMetadata({
    locale,
    path: `/industries/${slug}`,
    title: t("industryMetaTitle", { for: industry.for[l] }),
    description: t("industryMetaDescription", { for: industry.for[l], price: fromPrice(locale) }),
  });
}

export default async function IndustryPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const industry = getIndustry(slug);
  if (!industry) notFound();
  const l = locale as Locale;
  const t = await getTranslations("landing");

  return (
    <>
      <JsonLd
        data={service({
          locale: l,
          path: `/industries/${slug}`,
          name: t("industryH1", { for: industry.for[l] }),
          description: t("industryMetaDescription", {
            for: industry.for[l],
            price: fromPrice(locale),
          }),
        })}
      />
      <LandingPage
        crumbs={[
          [t("home"), localePath(locale)],
          [industry.name[l], localePath(locale, `/industries/${slug}`)],
        ]}
        eyebrow={t("industryEyebrow")}
        title={t("industryH1", { for: industry.for[l] })}
        intro={industry.intro[l]}
        searchesTitle={t("industrySearchesTitle")}
        searches={industry.searches[l]}
        list={{ title: t("checklistTitle"), items: industry.checklist[l], icon: "check" }}
        links={{
          title: t("industriesTitle"),
          items: industries
            .filter((i) => i.slug !== slug)
            .map((i) => ({
              href: localePath(locale, `/industries/${i.slug}`),
              label: i.name[l],
            })),
        }}
      />
    </>
  );
}
