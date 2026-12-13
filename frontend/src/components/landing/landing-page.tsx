import { ArrowRight, Check, MapPin, Search } from "lucide-react";
import NextLink from "next/link";
import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CtaButtons } from "@/components/cta-buttons";
import { FinalCta } from "@/components/sections/final-cta";
import { fromPrice } from "@/lib/pricing";
import { localePath } from "@/lib/seo";
import { section } from "@/lib/ui";

type Props = {
  crumbs: [string, string][];
  eyebrow: string;
  title: string;
  intro: string;
  searchesTitle: string;
  searches: string[];
  /** Areas for a city, profile checklist for an industry. */
  list: { title: string; items: string[]; icon: "pin" | "check" };
  links: { title: string; items: { href: string; label: string }[] };
};

const serviceKeys = ["maps", "reviews", "ai"] as const;

/** One template for every city and industry page; all content arrives as props. */
export function LandingPage(p: Props) {
  const t = useTranslations("landing");
  const ts = useTranslations("services");
  const locale = useLocale();
  const from = fromPrice(locale);
  const Icon = p.list.icon === "pin" ? MapPin : Check;

  return (
    <>
      <div aria-hidden="true" className="awning" />
      <section className="container-page pt-8 pb-16 md:pt-10 md:pb-20">
        <Breadcrumbs crumbs={p.crumbs} label={t("breadcrumb")} />
        <p className="mt-10 text-[15px] font-semibold tracking-wide text-clay uppercase">
          {p.eyebrow}
        </p>
        <h1 className="h1 mt-4 max-w-[900px] text-ink">{p.title}</h1>
        <p className="mt-6 max-w-[680px] text-xl leading-relaxed">{p.intro}</p>
        <CtaButtons className="mt-8" />
        {from && (
          <p className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-[17px] font-semibold text-ink">
            {t("pricingLine", { price: from })}
            <NextLink
              href={`${localePath(locale)}#pricing`}
              className="group inline-flex items-center gap-1.5 text-leaf underline decoration-leaf/30 underline-offset-4 hover:decoration-leaf"
            >
              {t("seePricing")}
              <ArrowRight
                className="size-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden
              />
            </NextLink>
          </p>
        )}
      </section>

      <section className="bg-paper-2 py-16 md:py-20">
        <div className="container-page grid gap-10 md:grid-cols-2 md:gap-16">
          <Block title={p.searchesTitle}>
            <ul className="mt-6 space-y-3">
              {p.searches.map((s) => (
                <li
                  key={s}
                  className="flex items-center gap-3 rounded-full bg-surface px-5 py-3 text-[16px] font-medium text-ink shadow-soft"
                >
                  <Search className="size-4 shrink-0 text-muted" aria-hidden />
                  {s}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[15px] text-muted">{t("searchesNote")}</p>
          </Block>
          <Block title={p.list.title}>
            <ul className={`mt-6 grid gap-3 ${p.list.icon === "pin" ? "sm:grid-cols-2" : ""}`}>
              {p.list.items.map((item) => (
                <li key={item} className="flex items-start gap-3 text-[17px] text-ink">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-leaf-tint text-leaf">
                    <Icon className="size-3.5" strokeWidth={2.5} aria-hidden />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </Block>
        </div>
      </section>

      <section className={section}>
        <div className="container-page">
          <h2 className="h2 max-w-[700px]">{t("servicesTitle")}</h2>
          <ul className="mt-10 grid gap-5 md:grid-cols-3">
            {serviceKeys.map((k) => (
              <li key={k} className="rounded-[24px] border border-line p-7">
                <h3 className="text-[22px] leading-tight font-bold tracking-tight text-ink">
                  {ts(`items.${k}.title`)}
                </h3>
                <p className="mt-3 text-[16px]">{ts(`items.${k}.body`)}</p>
              </li>
            ))}
          </ul>

          <h2 className="mt-20 text-[26px] font-bold tracking-tight text-ink">{p.links.title}</h2>
          <ul className="mt-6 flex flex-wrap gap-3">
            {p.links.items.map((l) => (
              <li key={l.href}>
                <NextLink
                  href={l.href}
                  className="inline-flex h-11 items-center rounded-full border border-line-strong px-5 text-[15px] font-semibold text-ink transition-colors hover:border-ink/40 hover:bg-paper-2"
                >
                  {l.label}
                </NextLink>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FinalCta />
    </>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="text-[28px] leading-tight font-bold tracking-tight text-ink">{title}</h2>
      {children}
    </div>
  );
}
