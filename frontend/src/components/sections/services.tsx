import { MapPin, Sparkles, Star, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { section, sectionTitle } from "@/lib/ui";

const items: { id: "maps" | "ai" | "reviews"; icon: LucideIcon; tile: string }[] = [
  { id: "maps", icon: MapPin, tile: "bg-leaf text-white" },
  { id: "ai", icon: Sparkles, tile: "bg-wheat text-ink" },
  { id: "reviews", icon: Star, tile: "bg-clay text-white" },
];

export function Services() {
  const t = useTranslations("services");

  return (
    <section id="services" className={section} aria-labelledby="services-title">
      <div className="container-page">
        <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end">
          <h2 id="services-title" className={`${sectionTitle} max-w-[640px]`}>
            {t("title")}
          </h2>
          <p className="max-w-[520px] text-lg lg:justify-self-end">{t("intro")}</p>
        </div>

        <ul className="mt-14 grid gap-5">
          {items.map(({ id, icon: Icon, tile }) => {
            const tasks = t.raw(`items.${id}.tasks`) as string[];
            return (
              <li
                key={id}
                className="grid gap-6 rounded-[28px] bg-paper-2 p-7 md:grid-cols-[88px_1fr_1fr] md:gap-10 md:p-10"
              >
                <span
                  aria-hidden="true"
                  className={`grid size-[72px] place-items-center rounded-[22px] md:size-[88px] ${tile}`}
                >
                  <Icon className="size-9" strokeWidth={2} />
                </span>
                <div>
                  <h3 className="text-[26px] leading-tight font-bold tracking-tight md:text-[30px]">
                    {t(`items.${id}.title`)}
                  </h3>
                  <p className="mt-3 max-w-[460px] text-[17px]">{t(`items.${id}.body`)}</p>
                </div>
                <div>
                  <p className="text-[15px] font-semibold text-ink">{t("weDo")}</p>
                  <ul className="mt-3 grid gap-2">
                    {tasks.map((task) => (
                      <li key={task} className="flex gap-3 text-ink">
                        <span
                          aria-hidden="true"
                          className="mt-[9px] size-2 shrink-0 rounded-full bg-clay"
                        />
                        {task}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-5 rounded-[14px] bg-surface px-4 py-3 text-[15px]">
                    <span className="font-semibold text-ink">{t("yourPart")}</span>{" "}
                    {t(`items.${id}.yours`)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>

        <p className="mt-8 text-[15px] font-medium text-muted">{t("soon")}</p>
      </div>
    </section>
  );
}
