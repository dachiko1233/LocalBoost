import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { eyebrow, section } from "@/lib/ui";

type Item = { q: string; a: string };

export function Faq() {
  const t = useTranslations("faq");
  const items = t.raw("items") as Item[];

  return (
    <section id="faq" className={`${section} bg-surface`} aria-labelledby="faq-title">
      <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <p className={eyebrow}>{t("eyebrow")}</p>
          <h2 id="faq-title" className="h2 mt-4">
            {t("title")}
          </h2>
        </div>
        <div className="grid gap-3">
          {items.map((item) => (
            <details
              key={item.q}
              className="group rounded-[18px] border border-line bg-sand open:bg-surface open:shadow-[0_16px_32px_-24px_rgba(30,42,51,0.4)]"
            >
              <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-4 px-6 py-4 text-[17px] font-bold text-ink">
                {item.q}
                <ChevronDown
                  className="size-5 shrink-0 text-muted transition-transform group-open:rotate-180"
                  aria-hidden
                />
              </summary>
              <p className="px-6 pb-5">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
