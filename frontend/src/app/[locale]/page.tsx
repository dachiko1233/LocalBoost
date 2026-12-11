import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { JsonLd } from "@/components/json-ld";
import { About } from "@/components/sections/about";
import { BeforeAfter } from "@/components/sections/before-after";
import { Faq } from "@/components/sections/faq";
import { FinalCta } from "@/components/sections/final-cta";
import { Hero } from "@/components/sections/hero";
import { HowItWorks } from "@/components/sections/how-it-works";
import { Pricing } from "@/components/sections/pricing";
import { Problem } from "@/components/sections/problem";
import { Services } from "@/components/sections/services";
import type { Locale } from "@/i18n/routing";
import { faqPage, professionalService } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return pageMetadata({
    locale,
    path: "/",
    title: t("title"),
    description: t("description"),
    absoluteTitle: true,
  });
}

export default async function Home({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [tm, tp, tf, ta] = await Promise.all([
    getTranslations("meta"),
    getTranslations("pricing"),
    getTranslations("faq"),
    getTranslations("about"),
  ]);

  return (
    <>
      <JsonLd
        data={[
          professionalService({
            locale: locale as Locale,
            description: tm("description"),
            founder: ta("photoAlt"),
            planText: (id) => ({
              name: tp(`plans.${id}.name`),
              description: tp(`plans.${id}.description`),
            }),
          }),
          faqPage(tf.raw("items") as { q: string; a: string }[]),
        ]}
      />
      <Hero />
      <Problem />
      <Services />
      <About />
      <HowItWorks />
      <BeforeAfter />
      <Pricing />
      <Faq />
      <FinalCta />
    </>
  );
}
