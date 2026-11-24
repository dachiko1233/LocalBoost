"use client";

import { ArrowRight, Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState, type MouseEvent } from "react";
import { Link } from "@/i18n/navigation";
import { scrollToSection } from "@/lib/scroll";
import { LanguageSwitch } from "./language-switch";
import { Logo } from "./logo";

const links = [
  { id: "services", key: "services" },
  { id: "about", key: "about" },
  { id: "how", key: "how" },
  { id: "pricing", key: "pricing" },
  { id: "faq", key: "faq" },
] as const;

type SectionId = (typeof links)[number]["id"];

export function Header() {
  const t = useTranslations("nav");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<SectionId | null>(null);
  const close = () => setOpen(false);

  // On the home page, centre the section instead of jumping its top under the header.
  function goTo(e: MouseEvent<HTMLAnchorElement>, id: string) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!document.getElementById(id)) return; // other pages: normal link to /#id
    e.preventDefault();
    setOpen(false);
    // Wait a frame so the mobile menu's scroll lock is released first.
    requestAnimationFrame(() => scrollToSection(id));
  }

  // Solid background once the page has scrolled.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Highlight the section currently in view.
  useEffect(() => {
    const sections = links
      .map((l) => document.getElementById(l.id))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id as SectionId);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    const onTop = () => {
      if (window.scrollY < 200) setActive(null);
    };
    window.addEventListener("scroll", onTop, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onTop);
    };
  }, []);

  // Mobile menu: lock page scroll and close on Escape.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const solid = scrolled || open;

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors duration-300 ${
        solid ? "border-line bg-paper/95 backdrop-blur" : "border-transparent bg-paper"
      }`}
    >
      <div className="container-page flex h-[72px] items-center gap-10">
        <Link href="/" aria-label={t("home")} onClick={close} className="shrink-0">
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden min-w-0 flex-1 lg:block">
          <ul className="flex items-center gap-7 whitespace-nowrap">
            {links.map((l) => {
              const isActive = active === l.id;
              return (
                <li key={l.id}>
                  <Link
                    href={`/#${l.id}`}
                    onClick={(e) => goTo(e, l.id)}
                    aria-current={isActive ? "true" : undefined}
                    className={`relative inline-flex h-10 items-center text-[15px] font-medium transition-colors after:absolute after:inset-x-0 after:bottom-1.5 after:h-0.5 after:origin-left after:rounded-full after:bg-leaf after:transition-transform after:duration-300 ${
                      isActive
                        ? "text-ink after:scale-x-100"
                        : "text-body after:scale-x-0 hover:text-ink hover:after:scale-x-100"
                    }`}
                  >
                    {t(l.key)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto hidden shrink-0 items-center gap-5 lg:flex">
          <LanguageSwitch />
          <span aria-hidden="true" className="h-6 w-px bg-line-strong" />
          <Link
            href="/#contact"
            onClick={(e) => goTo(e, "contact")}
            className="group inline-flex h-11 items-center gap-2 rounded-full bg-leaf px-5 text-[15px] font-semibold whitespace-nowrap text-white transition-colors hover:bg-leaf-dark"
          >
            {t("cta")}
            <ArrowRight
              className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden
            />
          </Link>
        </div>

        <button
          type="button"
          className="-mr-2 ml-auto grid size-12 shrink-0 cursor-pointer place-items-center rounded-full text-ink transition-colors hover:bg-paper-2 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? t("closeMenu") : t("openMenu")}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-6" aria-hidden /> : <Menu className="size-6" aria-hidden />}
        </button>
      </div>

      {open && (
        <div
          id="mobile-menu"
          className="fixed inset-x-0 top-[73px] bottom-0 overflow-y-auto bg-paper lg:hidden"
        >
          <nav aria-label="Mobile" className="container-page flex min-h-full flex-col py-6">
            <ul className="flex flex-col border-t border-line">
              {links.map((l) => (
                <li key={l.id} className="border-b border-line">
                  <Link
                    href={`/#${l.id}`}
                    onClick={(e) => goTo(e, l.id)}
                    className="flex min-h-16 items-center justify-between font-display text-[28px] font-semibold text-ink"
                  >
                    {t(l.key)}
                    <ArrowRight className="size-5 text-muted" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-auto flex flex-col gap-4 pt-10">
              <LanguageSwitch large />
              <Link
                href="/#contact"
                onClick={(e) => goTo(e, "contact")}
                className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-leaf text-base font-semibold text-white transition-colors hover:bg-leaf-dark"
              >
                {t("cta")}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
