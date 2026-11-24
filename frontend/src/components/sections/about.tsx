import { Languages, User } from "lucide-react";
import { useTranslations } from "next-intl";
import { eyebrow, section, sectionTitle } from "@/lib/ui";

export function About() {
  const t = useTranslations("about");

  return (
    <section id="about" className={`${section} bg-paper-2`} aria-labelledby="about-title">
      <div className="container-page grid items-center gap-12 md:grid-cols-[340px_1fr] md:gap-20">
        {/* Arch-shaped photo frame; swap the placeholder for <Image> when the photo is ready. */}
        <div className="relative mx-auto w-full max-w-[340px]">
          <div
            aria-hidden="true"
            className="absolute -inset-3 translate-x-4 translate-y-4 rounded-t-full rounded-b-[28px] bg-leaf-tint"
          />
          <div
            role="img"
            aria-label={t("photoAlt")}
            className="relative grid aspect-[4/5] w-full place-items-center rounded-t-full rounded-b-[28px] border-2 border-dashed border-line-strong bg-paper-2 text-muted"
          >
            <User className="size-20" aria-hidden />
          </div>
        </div>
        <div>
          <p className={eyebrow}>{t("eyebrow")}</p>
          <h2 id="about-title" className={sectionTitle}>
            {t("title")}
          </h2>
          <p className="mt-6 max-w-[620px] text-lg">{t("bio")}</p>
          <p className="mt-8 flex max-w-[620px] items-start gap-4 rounded-[var(--radius-card-sm)] bg-surface border border-line p-5 text-[17px] font-semibold text-ink">
            <Languages className="mt-1 size-5 shrink-0 text-leaf" aria-hidden />
            <span className="md:min-h-[2lh]">{t("languages")}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
