import { useTranslations } from "next-intl";
import { eyebrow, section, sectionTitle } from "@/lib/ui";

const items = ["maps", "reviews", "ai"] as const;

export function Services() {
  const t = useTranslations("services");

  return (
    <section id="services" className={section} aria-labelledby="services-title">
      <div className="container-page">
        <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end">
          <div>
            <p className={eyebrow}>{t("eyebrow")}</p>
            <h2 id="services-title" className={`${sectionTitle} max-w-[640px]`}>
              {t("title")}
            </h2>
          </div>
          <p className="max-w-[520px] text-lg lg:justify-self-end">{t("intro")}</p>
        </div>

        <ol className="mt-14 border-t border-ink">
          {items.map((id, i) => {
            const tasks = t.raw(`items.${id}.tasks`) as string[];
            return (
              <li
                key={id}
                className="reveal grid gap-6 border-b border-line py-10 md:grid-cols-[80px_1fr_1fr] md:gap-10 md:py-12"
              >
                <span className="font-display text-[40px] leading-none text-clay italic tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="font-display text-[30px] leading-tight font-semibold md:text-[34px]">
                    {t(`items.${id}.title`)}
                  </h3>
                  <p className="mt-3 max-w-[460px] text-[17px]">{t(`items.${id}.body`)}</p>
                </div>
                <div>
                  <p className="text-[13px] font-semibold tracking-wide text-muted uppercase">
                    {t("weDo")}
                  </p>
                  <ul className="mt-3 grid gap-2">
                    {tasks.map((task) => (
                      <li key={task} className="flex gap-3 text-ink">
                        <span aria-hidden="true" className="text-leaf">
                          —
                        </span>
                        {task}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-5 border-l-2 border-wheat pl-4 text-[15px]">
                    <span className="font-semibold text-ink">{t("yourPart")}</span>{" "}
                    {t(`items.${id}.yours`)}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>

        <p className="mt-8 text-[15px] font-medium text-muted">{t("soon")}</p>
      </div>
    </section>
  );
}
