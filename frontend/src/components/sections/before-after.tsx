import { Check, Info, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { section, sectionTitle } from "@/lib/ui";

export function BeforeAfter() {
  const t = useTranslations("beforeAfter");
  const before = t.raw("before.items") as string[];
  const after = t.raw("after.items") as string[];

  return (
    <section className={section} aria-labelledby="ba-title">
      <div className="container-page">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <h2 id="ba-title" className={sectionTitle}>
            {t("title")}
          </h2>
          <p className="inline-flex shrink-0 items-center gap-2 self-start text-sm font-medium text-muted md:self-auto">
            <Info className="size-4" aria-hidden />
            {t("label")}
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          <Side title={t("before.title")} items={before} good={false} />
          <Side title={t("after.title")} items={after} good />
        </div>
      </div>
    </section>
  );
}

function Side(props: { title: string; items: string[]; good: boolean }) {
  const { title, items, good } = props;
  return (
    <article
      className={`rounded-[28px] p-8 md:p-10 ${good ? "bg-wheat md:rotate-1" : "bg-paper-2 md:-rotate-1"}`}
    >
      <h3 className="text-[28px] font-bold tracking-tight">{title}</h3>

      <ul className="mt-6 grid gap-3.5">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-3">
            <span
              className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full ${
                good ? "bg-leaf text-white" : "bg-clay-tint text-clay"
              }`}
            >
              {good ? (
                <Check className="size-3.5" strokeWidth={3} aria-hidden />
              ) : (
                <X className="size-3.5" strokeWidth={3} aria-hidden />
              )}
            </span>
            <span className={good ? "font-medium text-ink" : "text-body line-through decoration-clay/50"}>
              {item}
            </span>
          </li>
        ))}
      </ul>
    </article>
  );
}
