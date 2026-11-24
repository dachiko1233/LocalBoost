import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { section } from "@/lib/ui";

const points = ["hours", "photos", "reviews", "ai"] as const;

export function Problem() {
  const t = useTranslations("problem");

  return (
    <section className={`${section} bg-surface`} aria-labelledby="problem-title">
      <div className="container-page">
        <h2 id="problem-title" className="h2 reveal max-w-[980px] min-h-[5lh] md:min-h-[3lh]">
          {t("title")}
        </h2>

        <div className="mt-12 grid gap-10 border-t border-line pt-10 md:mt-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <p className="max-w-[480px] min-h-[6lh] text-lg md:min-h-0">{t("body")}</p>
          <ul className="divide-y divide-line border-y border-line">
            {points.map((p, i) => (
              <li
                key={p}
                className="reveal flex min-h-[76px] items-center gap-5 py-4 text-[17px] font-semibold text-ink"
              >
                <span className="w-7 shrink-0 font-display text-[15px] font-medium text-muted tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="flex-1">{t(`points.${p}`)}</span>
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-clay-tint text-clay">
                  <X className="size-4.5" aria-hidden />
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
