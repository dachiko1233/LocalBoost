import { Check } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { currency, plans } from "@/lib/pricing";
import { btn, eyebrow, section } from "@/lib/ui";

export function Pricing() {
  const t = useTranslations("pricing");
  const locale = useLocale();
  const fmt = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  });

  return (
    <section id="pricing" className={`${section} bg-surface`} aria-labelledby="pricing-title">
      <div className="container-page">
        <p className={eyebrow}>{t("eyebrow")}</p>
        <h2 id="pricing-title" className="h2 mt-4">
          {t("title")}
        </h2>

        <div className="mt-12 grid items-stretch gap-5 lg:grid-cols-3">
          {plans.map((plan) => {
            const dark = plan.featured;
            const features = t.raw(`plans.${plan.id}.features`) as string[];
            return (
              <article
                key={plan.id}
                className={`relative flex flex-col rounded-[24px] border p-8 ${
                  dark ? "border-ink bg-ink text-white" : "border-line bg-sand"
                }`}
              >
                {dark && (
                  <span className="absolute -top-3.5 left-8 rounded-full bg-terracotta px-3 py-1 text-[12px] font-bold text-white">
                    {t("popular")}
                  </span>
                )}
                <h3 className={`text-xl font-extrabold ${dark ? "text-white!" : ""}`}>
                  {t(`plans.${plan.id}.name`)}
                </h3>
                <p className={`mt-1 ${dark ? "text-white/75" : "text-muted"}`}>
                  {t(`plans.${plan.id}.description`)}
                </p>
                <p className="mt-6 flex items-baseline gap-1.5">
                  <span
                    className={`text-[44px] leading-none font-extrabold tracking-tight ${
                      dark ? "text-white" : "text-ink"
                    }`}
                  >
                    {plan.price === null ? t("placeholder") : fmt.format(plan.price)}
                  </span>
                  <span className={dark ? "text-white/75" : "text-muted"}>
                    {plan.billing === "once" ? t("once") : t("perMonth")}
                  </span>
                </p>
                <ul className="mt-7 grid gap-3">
                  {features.map((f) => (
                    <li key={f} className="flex items-start gap-3">
                      <Check
                        className={`mt-0.5 size-5 shrink-0 ${dark ? "text-terracotta-light" : "text-whatsapp"}`}
                        aria-hidden
                      />
                      <span className={dark ? "text-white/90" : "text-ink"}>{f}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-8">
                  <Link href="/#check" className={`${dark ? btn.primary : btn.outline} w-full`}>
                    {t("cta")}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
        <p className="mt-8 text-center text-[15px] font-medium text-muted">{t("footnote")}</p>
      </div>
    </section>
  );
}
