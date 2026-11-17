import { Clock, Globe, MapPin, Navigation, Phone, Search, Sparkles, Star } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { btn } from "@/lib/ui";
import { whatsappHref } from "@/lib/whatsapp";
import { WhatsAppIcon } from "../whatsapp-icon";

export function Hero() {
  const t = useTranslations("hero");
  const tc = useTranslations("common");
  const wa = whatsappHref(tc("whatsappMessage"));

  return (
    <section className="overflow-hidden pt-10 pb-16 md:pt-16 md:pb-24">
      <div className="container-page grid items-center gap-14 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-[13px] font-semibold text-sea">
            <MapPin className="size-4" aria-hidden />
            {t("badge")}
          </p>
          <h1 className="h1 mt-6">
            {t.rich("title", {
              accent: (chunks) => <span className="text-terracotta">{chunks}</span>,
            })}
          </h1>
          <p className="mt-6 max-w-[560px] text-lg text-body">{t("subtitle")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/#check" className={btn.primary}>
              {t("ctaPrimary")}
            </Link>
            {wa && (
              <a href={wa} target="_blank" rel="noopener noreferrer" className={btn.outline}>
                <WhatsAppIcon className="size-5 text-whatsapp" />
                {t("ctaWhatsapp")}
              </a>
            )}
          </div>
          <p className="mt-4 text-sm text-muted">{t("micro")}</p>
        </div>

        <PhoneIllustration />
      </div>
    </section>
  );
}

/** Pure HTML/CSS illustration of a generic map listing. Deliberately not a copy of Google's UI. */
function PhoneIllustration() {
  const t = useTranslations("hero");

  return (
    <div className="relative mx-auto mb-20 w-full max-w-[380px] lg:mr-0" aria-hidden="true">
      <div className="rounded-[44px] border border-line-strong bg-ink p-3 shadow-[0_30px_60px_-30px_rgba(30,42,51,0.45)]">
        <div className="overflow-hidden rounded-[34px] bg-surface">
          {/* search bar */}
          <div className="px-4 pt-5 pb-3">
            <div className="flex items-center gap-2 rounded-full border border-line bg-sand px-4 py-2.5 text-sm text-body">
              <Search className="size-4 text-muted" />
              {t("phone.search")}
            </div>
          </div>

          {/* map */}
          <div className="relative h-44 bg-sea-tint">
            <div className="absolute inset-x-0 top-[30%] h-3 -rotate-6 bg-surface/90" />
            <div className="absolute inset-y-0 left-[38%] w-3 rotate-12 bg-surface/90" />
            <div className="absolute inset-x-0 top-[72%] h-2 rotate-3 bg-surface/70" />
            <div className="absolute right-0 bottom-0 h-16 w-28 rounded-tl-[48px] bg-[#cfe2ea]" />
            <span className="absolute top-[22%] left-[18%] size-3 rounded-full bg-line-strong" />
            <span className="absolute top-[58%] left-[70%] size-3 rounded-full bg-line-strong" />
            <span className="absolute top-[44%] left-[44%] grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-terracotta text-white ring-4 ring-surface">
              <MapPin className="size-5" />
            </span>
          </div>

          {/* listing card */}
          <div className="p-4">
            <div className="rounded-[18px] border border-line bg-surface p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[17px] font-extrabold tracking-tight text-ink">
                    {t("phone.name")}
                  </p>
                  <p className="text-[13px] text-muted">{t("phone.category")}</p>
                </div>
                <span className="rounded-full bg-terracotta-tint px-2.5 py-1 text-[11px] font-bold text-terracotta">
                  {t("exampleLabel")}
                </span>
              </div>
              <div className="mt-2 flex items-center gap-1.5 text-[13px]">
                <span className="font-bold text-ink">4.8</span>
                <span className="flex text-star">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star key={i} className="size-3.5 fill-current" />
                  ))}
                </span>
                <span className="text-muted">{t("phone.reviews")}</span>
              </div>
              <p className="mt-1.5 flex items-center gap-1.5 text-[13px]">
                <Clock className="size-3.5 text-whatsapp" />
                <span className="font-semibold text-whatsapp">{t("phone.status")}</span>
                <span className="text-muted">· {t("phone.closes")}</span>
              </p>
              <div className="mt-4 grid grid-cols-3 gap-2">
                <PhoneAction
                  icon={<Navigation className="size-4" />}
                  label={t("phone.directions")}
                />
                <PhoneAction icon={<Phone className="size-4" />} label={t("phone.call")} />
                <PhoneAction icon={<Globe className="size-4" />} label={t("phone.website")} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* floating AI answer card */}
      <div className="absolute -bottom-24 -left-2 w-[260px] rounded-[18px] border border-line bg-surface p-4 shadow-[0_20px_40px_-20px_rgba(30,42,51,0.35)] sm:-left-12">
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-1.5 text-[12px] font-bold text-sea">
            <Sparkles className="size-4" />
            {t("ai.label")}
          </p>
          <span className="text-[11px] font-semibold text-muted">{t("ai.note")}</span>
        </div>
        <p className="mt-2 text-[13px] leading-snug text-ink">{t("ai.text")}</p>
      </div>
    </div>
  );
}

function PhoneAction({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <span className="flex flex-col items-center gap-1 rounded-xl bg-sea-tint py-2 text-[11px] font-semibold text-sea">
      {icon}
      {label}
    </span>
  );
}
