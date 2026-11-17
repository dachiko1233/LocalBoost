import { MapPinned, MessageSquareHeart, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { eyebrow, section } from "@/lib/ui";

const items = [
  { key: "maps", Icon: MapPinned },
  { key: "reviews", Icon: MessageSquareHeart },
  { key: "ai", Icon: Sparkles },
] as const;

export function Services() {
  const t = useTranslations("services");

  return (
    <section id="services" className={section} aria-labelledby="services-title">
      <div className="container-page">
        <p className={eyebrow}>{t("eyebrow")}</p>
        <h2 id="services-title" className="h2 mt-4 max-w-[720px]">
          {t("title")}
        </h2>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {items.map(({ key, Icon }) => (
            <article
              key={key}
              className="rounded-[24px] border border-line bg-surface p-7 transition-shadow hover:shadow-[0_20px_40px_-28px_rgba(30,42,51,0.4)]"
            >
              <span className="grid size-12 place-items-center rounded-2xl bg-sea-tint text-sea">
                <Icon className="size-6" aria-hidden />
              </span>
              <h3 className="mt-6 text-xl font-extrabold tracking-tight">
                {t(`items.${key}.title`)}
              </h3>
              <p className="mt-3">{t(`items.${key}.body`)}</p>
            </article>
          ))}
        </div>
        <p className="mt-8 text-[15px] font-medium text-muted">{t("soon")}</p>
      </div>
    </section>
  );
}
