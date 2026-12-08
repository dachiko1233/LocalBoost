import { useTranslations } from "next-intl";
import { section, sectionTitle } from "@/lib/ui";

const steps = ["talk", "fix", "care"] as const;

export function HowItWorks() {
  const t = useTranslations("how");

  return (
    <section id="how" className={`${section} bg-forest text-white`} aria-labelledby="how-title">
      <div className="container-page">
        <h2 id="how-title" className={`${sectionTitle} text-white!`}>
          {t("title")}
        </h2>

        <ol className="mt-14 grid gap-5 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s} className="rounded-[28px] bg-white/[0.06] p-8 ring-1 ring-white/10">
              <span className="grid size-14 place-items-center rounded-full bg-wheat text-[24px] font-bold text-ink tabular-nums">
                {i + 1}
              </span>
              <p className="mt-7 text-[15px] font-medium text-wheat">{t(`steps.${s}.when`)}</p>
              <h3 className="mt-1 text-[26px] leading-tight font-bold tracking-tight text-white!">
                {t(`steps.${s}.title`)}
              </h3>
              <p className="mt-3 text-white/85">{t(`steps.${s}.body`)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
