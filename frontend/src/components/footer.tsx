import { useLocale, useTranslations } from "next-intl";
import { cities, industries } from "@/content/landing";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { site } from "@/lib/site";
import { Logo } from "./logo";

export function Footer() {
  const t = useTranslations("footer");
  const tn = useTranslations("footerNav");
  const tb = useTranslations("blog");
  const locale = useLocale() as Locale;
  const year = new Date().getFullYear();

  const columns = [
    {
      title: tn("cities"),
      links: cities.map((c) => ({ href: `/cities/${c.slug}`, label: c.name[locale] })),
    },
    {
      title: tn("industries"),
      links: industries.map((i) => ({ href: `/industries/${i.slug}`, label: i.name[locale] })),
    },
    {
      title: tn("company"),
      links: [
        { href: "/blog", label: tb("title") },
        // TODO: /privacy and /terms pages don't exist yet; not prefetched so they don't 404 in the console.
        { href: "/privacy", label: t("privacy"), prefetch: false },
        { href: "/terms", label: t("terms"), prefetch: false },
        { href: "/#contact", label: t("contact") },
      ],
    },
  ];

  return (
    <footer className="bg-forest py-14 text-white/80">
      <div className="container-page grid gap-10 md:grid-cols-[1.2fr_repeat(3,1fr)]">
        <div className="max-w-[360px]">
          <Logo inverted />
          <p className="mt-3 text-[15px]">{t("tagline")}</p>
        </div>
        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="text-[13px] font-semibold tracking-wider text-wheat uppercase">
              {col.title}
            </h2>
            <ul className="mt-4 space-y-1 text-[15px] font-medium">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    prefetch={"prefetch" in l ? l.prefetch : undefined}
                    className="inline-flex min-h-8 items-center hover:text-white"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="container-page mt-12 border-t border-white/10 pt-6 text-sm">
        © {year} {site.name}. {t("rights")}
      </div>
    </footer>
  );
}
