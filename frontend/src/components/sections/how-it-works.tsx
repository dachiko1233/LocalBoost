import { useTranslations } from "next-intl";
import { eyebrowOnDark, section, sectionTitle } from "@/lib/ui";

const steps = ["talk", "fix", "care"] as const;

export function HowItWorks() {
  const t = useTranslations("how");

  return (
    <section
      id="how"
      className={`${section} relative overflow-hidden bg-forest text-white`}
      aria-labelledby="how-title"
    >
      <div className="container-page relative">
        <p className={eyebrowOnDark}>{t("eyebrow")}</p>
        <h2 id="how-title" className={`${sectionTitle} text-white!`}>
          {t("title")}
        </h2>

        <ol className="mt-16 grid gap-12 md:grid-cols-3 md:gap-8">
          {steps.map((s, i) => (
            <li key={s} className="reveal relative">
              <div className="flex items-center gap-4">
                <span className="font-display text-[64px] leading-none font-medium text-wheat tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {i < steps.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="hidden h-px flex-1 border-t border-dashed border-white/30 md:block"
                  />
                )}
              </div>
              <p className="mt-6 text-[13px] font-semibold tracking-wide text-wheat/80 uppercase">
                {t(`steps.${s}.when`)}
              </p>
              <h3 className="mt-2 font-display text-[26px] leading-tight font-semibold text-white!">
                {t(`steps.${s}.title`)}
              </h3>
              <p className="mt-3 max-w-[340px] text-white/80">{t(`steps.${s}.body`)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
