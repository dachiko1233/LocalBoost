import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { section, sectionTitle } from "@/lib/ui";

type Item = { q: string; a: string };

export function Faq() {
  const t = useTranslations("faq");
  const items = t.raw("items") as Item[];

  return (
    <section id="faq" className={section} aria-labelledby="faq-title">
      <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <h2 id="faq-title" className={sectionTitle}>
          {t("title")}
        </h2>
        <div className="grid gap-3">
          {items.map((item) => (
            <details key={item.q} className="group rounded-[22px] bg-paper-2 px-6 open:bg-leaf-tint">
              <summary className="flex min-h-[76px] cursor-pointer items-center justify-between gap-6 py-4 text-[18px] font-semibold text-ink">
                {item.q}
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-surface text-ink transition-[transform,background-color,color] duration-300 group-open:rotate-45 group-open:bg-leaf group-open:text-white">
                  <Plus className="size-4.5" aria-hidden />
                </span>
              </summary>
              <p className="max-w-[640px] pr-12 pb-6 text-[17px]">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
