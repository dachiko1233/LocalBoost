import { useTranslations } from "next-intl";
import { section } from "@/lib/ui";

const steps = ["check", "plan", "customers"] as const;

export function HowItWorks() {
  const t = useTranslations("how");

  return (
    <section id="how" className={`${section} bg-sea text-white`} aria-labelledby="how-title">
      <div className="container-page">
        <p className="inline-flex rounded-full bg-white/10 px-3 py-1 text-[13px] font-semibold text-white">
          {t("eyebrow")}
        </p>
        <h2 id="how-title" className="h2 mt-4 text-white!">
          {t("title")}
        </h2>
        <ol className="mt-12 grid gap-5 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s} className="rounded-[24px] border border-white/15 bg-white/[0.06] p-7">
              <span className="grid size-12 place-items-center rounded-full bg-white text-xl font-extrabold text-sea">
                {i + 1}
              </span>
              <h3 className="mt-6 text-xl font-extrabold tracking-tight text-white!">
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
