import { Languages, User } from "lucide-react";
import { useTranslations } from "next-intl";
import { eyebrow, section } from "@/lib/ui";

export function About() {
  const t = useTranslations("about");

  return (
    <section className={section} aria-labelledby="about-title">
      <div className="container-page grid items-center gap-10 md:grid-cols-[320px_1fr] md:gap-16">
        <div
          role="img"
          aria-label={t("photoAlt")}
          className="grid aspect-square w-full max-w-[320px] place-items-center rounded-[24px] border-2 border-dashed border-line-strong bg-sand-2 text-muted"
        >
          <User className="size-20" aria-hidden />
        </div>
        <div>
          <p className={eyebrow}>{t("eyebrow")}</p>
          <h2 id="about-title" className="h2 mt-4">
            {t("title")}
          </h2>
          <p className="mt-5 max-w-[620px] text-lg">{t("bio")}</p>
          <p className="mt-6 flex max-w-[620px] items-start gap-3 rounded-[18px] border border-line bg-surface p-5 font-semibold text-ink">
            <Languages className="mt-0.5 size-5 shrink-0 text-sea" aria-hidden />
            {t("languages")}
          </p>
        </div>
      </div>
    </section>
  );
}
