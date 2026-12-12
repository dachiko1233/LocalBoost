import { ArrowRight, Check } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { checkoutHref, currency, plans, type Plan } from "@/lib/pricing";
import { section } from "@/lib/ui";
import { whatsappHref } from "@/lib/whatsapp";
import { Link } from "@/i18n/navigation";

/** Three subscription cards; the featured plan is the dark one in the middle. */
export function Pricing() {
  const t = useTranslations("pricing");
  const locale = useLocale();
  const fmt = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  });

  return (
    <section id="pricing" className={`${section} bg-paper-2`} aria-labelledby="pricing-title">
      <div className="container-page">
        <div className="max-w-[640px]">
          <h2 id="pricing-title" className="h2">
            {t("title")}
          </h2>
          <p className="mt-6 text-lg">{t("intro")}</p>
        </div>

        <ul className="mt-14 grid gap-5 lg:grid-cols-3 lg:items-stretch">
          {plans.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              price={plan.price === null ? t("onRequest") : fmt.format(plan.price)}
            />
          ))}
        </ul>

        <div className="mt-8 flex flex-col gap-1 text-[15px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p className="font-medium">{t("footnote")}</p>
          {plans.some((p) => checkoutHref(p, locale)) && (
            <p className="text-[14px]">{t("secure")}</p>
          )}
        </div>
      </div>
    </section>
  );
}

function PlanCard({ plan, price }: { plan: Plan; price: string }) {
  const t = useTranslations("pricing");
  const name = t(`plans.${plan.id}.name`);
  const features = t.raw(`plans.${plan.id}.features`) as string[];
  const wa = whatsappHref(t("askMessage", { plan: name }));
  const pay = checkoutHref(plan, useLocale());
  const dark = plan.featured;

  const button = `group mt-8 inline-flex h-13 w-full cursor-pointer items-center justify-center gap-2 rounded-full px-6 text-[15px] font-semibold transition-[background-color,color,transform] duration-200 active:scale-[0.98] ${
    dark ? "bg-wheat text-ink-deep hover:bg-[#ffe27a]" : "bg-ink text-white hover:bg-leaf"
  }`;
  const buttonInner = (
    <>
      {t("subscribe")}
      <ArrowRight
        className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
        aria-hidden
      />
    </>
  );
  // Dodo checkout when its link is set; until then, WhatsApp or the contact form.
  const subscribe = pay ? (
    <a href={pay} className={button}>
      {buttonInner}
    </a>
  ) : wa ? (
    <a href={wa} target="_blank" rel="noopener noreferrer" className={button}>
      {buttonInner}
    </a>
  ) : (
    <Link href="/#contact" className={button}>
      {buttonInner}
    </Link>
  );

  const askClass = `mt-4 inline-flex min-h-6 items-center justify-center text-[14px] font-semibold underline underline-offset-4 transition-colors ${
    dark
      ? "text-paper/80 decoration-paper/30 hover:text-paper hover:decoration-paper"
      : "text-leaf decoration-leaf/30 hover:decoration-leaf"
  }`;

  return (
    <li
      className={`relative flex flex-col rounded-[28px] p-7 sm:p-9 ${
        dark
          ? "bg-forest text-paper shadow-[0_24px_48px_-24px_rgb(18_61_43/0.6)] lg:-my-4 lg:py-13"
          : "bg-surface"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <h3
          className={`text-[30px] leading-none font-bold tracking-tight ${dark ? "text-paper" : "text-ink"}`}
        >
          {name}
        </h3>
        {dark && (
          <span className="rounded-full bg-clay px-3 py-1 text-[13px] font-semibold text-white">
            {t("popular")}
          </span>
        )}
      </div>

      <p className={`mt-3 text-[15px] ${dark ? "text-paper/75" : "text-body"}`}>
        {t(`plans.${plan.id}.description`)}
      </p>

      <p className="mt-7 flex items-baseline gap-1.5">
        <span
          className={`text-[56px] leading-none font-extrabold tracking-tight tabular-nums ${dark ? "text-paper" : "text-ink"}`}
        >
          {price}
        </span>
        <span className={`text-[15px] ${dark ? "text-paper/70" : "text-muted"}`}>
          {plan.billing === "once" ? t("once") : t("perMonth")}
        </span>
      </p>

      <hr className={`mt-7 border-0 border-t ${dark ? "border-paper/15" : "border-line"}`} />

      <ul className="mt-7 flex-1 space-y-3.5">
        {features.map((f) => (
          <li key={f} className={`flex gap-3 text-[15px] ${dark ? "text-paper/90" : "text-body"}`}>
            <span
              className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${
                dark ? "bg-wheat/20 text-wheat" : "bg-leaf-tint text-leaf"
              }`}
            >
              <Check className="size-3" strokeWidth={3} aria-hidden />
            </span>
            {f}
          </li>
        ))}
      </ul>

      {subscribe}
      {wa ? (
        <a href={wa} target="_blank" rel="noopener noreferrer" className={askClass}>
          {t("ask")}
        </a>
      ) : (
        <Link href="/#contact" className={askClass}>
          {t("ask")}
        </Link>
      )}
    </li>
  );
}
