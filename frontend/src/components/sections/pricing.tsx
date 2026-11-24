import { useLocale, useTranslations } from "next-intl";
import { currency, plans } from "@/lib/pricing";
import { eyebrow, section, sectionTitle } from "@/lib/ui";
import { whatsappHref } from "@/lib/whatsapp";
import { Link } from "@/i18n/navigation";

/** Prices laid out like a menu board: one row per service, price on the right. */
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
      <div className="container-page grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div>
          <p className={eyebrow}>{t("eyebrow")}</p>
          <h2 id="pricing-title" className={sectionTitle}>
            {t("title")}
          </h2>
          <p className="mt-6 max-w-[420px] text-lg">{t("intro")}</p>
        </div>

        <div>
          <ul className="border-t border-ink">
            {plans.map((plan) => {
              const features = t.raw(`plans.${plan.id}.features`) as string[];
              const name = t(`plans.${plan.id}.name`);
              const wa = whatsappHref(t("askMessage", { plan: name }));
              return (
                <li key={plan.id} className="reveal border-b border-line py-8">
                  <div className="flex items-baseline gap-4">
                    <h3 className="font-display text-[28px] leading-tight font-semibold">{name}</h3>
                    <span
                      aria-hidden="true"
                      className="mb-2 hidden flex-1 border-b-2 border-dotted border-line-strong sm:block"
                    />
                    <p className="ml-auto shrink-0 text-right sm:ml-0">
                      <span className="font-display text-[34px] leading-none font-semibold text-ink tabular-nums">
                        {plan.price === null ? t("placeholder") : fmt.format(plan.price)}
                      </span>
                      <span className="ml-1 text-[15px] text-muted">
                        {plan.billing === "once" ? t("once") : t("perMonth")}
                      </span>
                    </p>
                  </div>
                  <p className="mt-1 font-medium text-ink">{t(`plans.${plan.id}.description`)}</p>
                  <p className="mt-3 max-w-[600px] text-[15px]">{features.join(" · ")}</p>
                  {wa ? (
                    <a
                      href={wa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex min-h-6 items-center text-[15px] font-semibold text-leaf underline decoration-leaf/30 underline-offset-4 transition-colors hover:decoration-leaf"
                    >
                      {t("ask")}
                    </a>
                  ) : (
                    <Link
                      href="/#contact"
                      className="mt-4 inline-flex min-h-6 items-center text-[15px] font-semibold text-leaf underline decoration-leaf/30 underline-offset-4 transition-colors hover:decoration-leaf"
                    >
                      {t("ask")}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="mt-6 text-[15px] font-medium text-muted">{t("footnote")}</p>
        </div>
      </div>
    </section>
  );
}
