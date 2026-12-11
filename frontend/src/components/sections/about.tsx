import Image from "next/image";
import { Languages } from "lucide-react";
import { useTranslations } from "next-intl";
import { section, sectionTitle } from "@/lib/ui";

export function About() {
  const t = useTranslations("about");

  return (
    <section id="about" className={section} aria-labelledby="about-title">
      <div className="container-page grid items-center gap-12 md:grid-cols-[340px_1fr] md:gap-20">
        {/* Printed-snapshot look: white border, soft shadow, slight tilt that settles on hover. */}
        <figure className="mx-auto w-full max-w-[340px] -rotate-2 rounded-[6px] bg-white p-3 pb-4 shadow-[0_2px_4px_rgb(28_26_23/0.08),0_18px_40px_-16px_rgb(28_26_23/0.35)] ring-1 ring-line transition-transform duration-500 ease-out hover:rotate-0 motion-reduce:transition-none">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[3px] bg-paper-2">
            <Image
              src="/dachi.jpg"
              alt={t("photoAlt")}
              fill
              sizes="(min-width: 768px) 340px, 100vw"
              className="object-cover object-[45%_30%]"
            />
          </div>
          <figcaption className="mt-3 text-center text-[15px] font-semibold text-ink">{t("photoAlt")}</figcaption>
        </figure>
        <div>
          <h2 id="about-title" className={sectionTitle}>
            {t("title")}
          </h2>
          <p className="mt-6 max-w-[620px] text-lg">{t("bio")}</p>
          <p className="mt-8 flex max-w-[620px] items-start gap-4 rounded-[18px] bg-leaf-tint p-5 text-[17px] font-semibold text-ink">
            <Languages className="mt-1 size-5 shrink-0 text-leaf" aria-hidden />
            <span>{t("languages")}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
