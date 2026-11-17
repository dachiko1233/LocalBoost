import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { btn } from "@/lib/ui";

// Placeholder until Phase 3 (audit tool UI).
export default async function AuditPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; city?: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { q = "", city = "" } = await searchParams;
  const t = await getTranslations("audit");

  return (
    <section className="container-page py-24">
      <h1 className="h2">{t("title")}</h1>
      <p className="mt-4 text-lg">{t("comingSoon")}</p>
      {q && (
        <p className="mt-2 text-xl font-bold text-ink">
          {q}
          {city && `, ${city}`}
        </p>
      )}
      <Link href="/" className={`${btn.outline} mt-8`}>
        {t("back")}
      </Link>
    </section>
  );
}
