import { ArrowRight, Check, Info, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { eyebrow, section, sectionTitle } from "@/lib/ui";

export function BeforeAfter() {
  const t = useTranslations("beforeAfter");
  const before = t.raw("before.items") as string[];
  const after = t.raw("after.items") as string[];

  return (
    <section className={section} aria-labelledby="ba-title">
      <div className="container-page">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className={eyebrow}>{t("eyebrow")}</p>
            <h2 id="ba-title" className={sectionTitle}>
              {t("title")}
            </h2>
          </div>
          <p className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-clay-tint px-3.5 py-1.5 text-sm font-semibold text-clay md:self-auto">
            <Info className="size-4" aria-hidden />
            {t("label")}
          </p>
        </div>

        <div className="reveal relative mt-12 grid overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface shadow-[var(--shadow-soft)] md:grid-cols-2">
          <Side title={t("before.title")} items={before} good={false} />
          <Side title={t("after.title")} items={after} good />
          <span
            aria-hidden="true"
            className="absolute top-1/2 left-1/2 hidden size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-line bg-surface text-ink shadow-[var(--shadow-soft)] md:grid"
          >
            <ArrowRight className="size-5" />
          </span>
        </div>
      </div>
    </section>
  );
}

function Side(props: { title: string; items: string[]; good: boolean }) {
  const { title, items, good } = props;
  return (
    <article
      className={`p-8 md:p-10 ${good ? "border-t border-line bg-leaf-tint/50 md:border-t-0 md:border-l" : ""}`}
    >
      <h3 className="text-[15px] font-bold tracking-wide text-muted">{title}</h3>

      <ul className="mt-6 grid gap-3.5">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-3">
            <span
              className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full ${
                good ? "bg-leaf text-white" : "bg-clay-tint text-clay"
              }`}
            >
              {good ? (
                <Check className="size-3.5" aria-hidden />
              ) : (
                <X className="size-3.5" aria-hidden />
              )}
            </span>
            <span className="text-ink">{item}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
