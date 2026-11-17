import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { section } from "@/lib/ui";

const points = ["hours", "photos", "reviews", "ai"] as const;

export function Problem() {
  const t = useTranslations("problem");

  return (
    <section className={`${section} bg-surface`} aria-labelledby="problem-title">
      <div className="container-page grid gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 id="problem-title" className="h2">
            {t("title")}
          </h2>
          <p className="mt-6 text-lg">{t("body")}</p>
        </div>
        <ul className="grid content-center gap-3">
          {points.map((p) => (
            <li
              key={p}
              className="flex items-center gap-4 rounded-[18px] border border-line bg-sand p-5 text-[17px] font-semibold text-ink"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-terracotta-tint text-terracotta">
                <X className="size-5" aria-hidden />
              </span>
              {t(`points.${p}`)}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
