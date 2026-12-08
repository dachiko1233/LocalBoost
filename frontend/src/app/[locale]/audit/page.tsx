import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AuditFlow } from "@/components/audit/audit-flow";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; city?: string }>;
};

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "audit" });
  return { title: t("title"), robots: { index: false } };
}

export default async function AuditPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { q = "", city = "" } = await searchParams;
  const t = await getTranslations("audit");

  return (
    <>
      <div aria-hidden="true" className="awning" />
      <section className="container-page pt-10 pb-24 md:pt-14">
        <h1 className="h1 max-w-[820px]">{t("title")}</h1>
        <p className="mt-5 max-w-[600px] text-lg">{t("intro")}</p>
        <div className="mt-10 md:mt-12">
          {/* Keyed so a new search from the form starts the flow fresh. */}
          <AuditFlow key={`${q}|${city}`} q={q.trim()} city={city.trim()} />
        </div>
      </section>
    </>
  );
}
