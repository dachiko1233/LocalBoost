import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { JsonLd } from "@/components/json-ld";
import { LandingPage } from "@/components/landing/landing-page";
import { cities, getCity, industries } from "@/content/landing";
import { routing, type Locale } from "@/i18n/routing";
import { fromPrice } from "@/lib/pricing";
import { service } from "@/lib/schema";
import { localePath, pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => cities.map((c) => ({ locale, slug: c.slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const city = getCity(slug);
  if (!city) return {};
  const l = locale as Locale;
  const t = await getTranslations({ locale, namespace: "landing" });
  return pageMetadata({
    locale,
    path: `/cities/${slug}`,
    title: t("cityMetaTitle", { in: city.in[l] }),
    description: t("cityMetaDescription", { in: city.in[l], price: fromPrice(locale) }),
  });
}

export default async function CityPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const city = getCity(slug);
  if (!city) notFound();
  const l = locale as Locale;
  const t = await getTranslations("landing");

  return (
    <>
      <JsonLd
        data={service({
          locale: l,
          path: `/cities/${slug}`,
          name: t("cityH1", { in: city.in[l] }),
          description: t("cityMetaDescription", { in: city.in[l], price: fromPrice(locale) }),
          areaServed: [city.name.en],
        })}
      />
      <LandingPage
        crumbs={[
          [t("home"), localePath(locale)],
          [city.name[l], localePath(locale, `/cities/${slug}`)],
        ]}
        eyebrow={t("cityEyebrow", { city: city.name[l] })}
        title={t("cityH1", { in: city.in[l] })}
        intro={city.intro[l]}
        searchesTitle={t("citySearchesTitle", { in: city.in[l] })}
        searches={city.searches}
        list={{ title: t("areasTitle"), items: city.areas[l], icon: "pin" }}
        links={{
          title: t("industriesTitle"),
          items: industries.map((i) => ({
            href: localePath(locale, `/industries/${i.slug}`),
            label: i.name[l],
          })),
        }}
      />
    </>
  );
}
