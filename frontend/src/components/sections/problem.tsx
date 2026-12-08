import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { section } from "@/lib/ui";

const points = ["hours", "photos", "reviews", "ai"] as const;

export function Problem() {
  const t = useTranslations("problem");

  return (
    <section className={`${section} bg-clay text-white`} aria-labelledby="problem-title">
      <div className="container-page">
        <h2 id="problem-title" className="h2 max-w-[1000px] text-white! md:min-h-[3lh]">
          {t("title")}
        </h2>

        <div className="mt-12 grid gap-10 md:mt-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <p className="max-w-[480px] text-lg text-white">{t("body")}</p>
          <ul className="grid gap-3 sm:grid-cols-2">
            {points.map((p) => (
              <li
                key={p}
                className="flex items-start gap-3 rounded-[18px] bg-surface p-5 text-[16px] font-semibold text-ink"
              >
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-clay-tint text-clay">
                  <X className="size-4" strokeWidth={2.75} aria-hidden />
                </span>
                {t(`points.${p}`)}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
