import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { eyebrow, section, sectionTitle } from "@/lib/ui";

type Item = { q: string; a: string };

export function Faq() {
  const t = useTranslations("faq");
  const items = t.raw("items") as Item[];

  return (
    <section id="faq" className={`${section} bg-surface`} aria-labelledby="faq-title">
      <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div>
          <p className={eyebrow}>{t("eyebrow")}</p>
          <h2 id="faq-title" className={sectionTitle}>
            {t("title")}
          </h2>
        </div>
        <div className="border-t border-line">
          {items.map((item) => (
            <details key={item.q} className="group border-b border-line">
              <summary className="flex min-h-[calc(2lh+2.5rem)] cursor-pointer items-center justify-between gap-6 py-5 text-[18px] font-semibold text-ink transition-colors hover:text-leaf sm:min-h-[76px]">
                {item.q}
                <span className="grid size-10 shrink-0 place-items-center rounded-full border border-line-strong text-ink transition-[transform,background-color,color,border-color] duration-300 group-open:rotate-45 group-open:border-ink group-open:bg-ink group-open:text-white">
                  <Plus className="size-4.5" aria-hidden />
                </span>
              </summary>
              <p className="max-w-[640px] pr-16 pb-6 text-[17px]">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
