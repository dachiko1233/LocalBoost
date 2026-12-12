import { Fragment, type ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { legal, legalEmail, legalLabels, legalUpdated, type LegalKind } from "@/content/legal";
import type { Locale } from "@/i18n/routing";
import { localePath } from "@/lib/seo";
import { Breadcrumbs } from "./breadcrumbs";

const linkCls =
  "font-semibold text-leaf underline decoration-leaf/30 underline-offset-4 hover:decoration-leaf";

/** Turns the contact email and the Cyprus DPA domain into links inside plain legal text. */
function linkify(text: string): ReactNode {
  const parts = text.split(/(hello@rankinglocal\.co|dataprotection\.gov\.cy)/);
  return parts.map((part, i) => {
    if (part === legalEmail)
      return (
        <a key={i} href={`mailto:${legalEmail}`} className={linkCls}>
          {part}
        </a>
      );
    if (part === "dataprotection.gov.cy")
      return (
        <a
          key={i}
          href="https://www.dataprotection.gov.cy"
          className={linkCls}
          target="_blank"
          rel="noopener noreferrer"
        >
          {part}
        </a>
      );
    return <Fragment key={i}>{part}</Fragment>;
  });
}

/** Renders a paragraph; "**Lead.** rest" gets a bold lead-in. */
function paragraph(text: string, key: number) {
  const m = /^\*\*(.+?)\*\*\s*(.*)$/s.exec(text);
  return (
    <p key={key} className="mt-5 text-[18px] leading-relaxed">
      {m ? (
        <>
          <strong className="font-semibold text-ink">{m[1]}</strong> {linkify(m[2]!)}
        </>
      ) : (
        linkify(text)
      )}
    </p>
  );
}

export async function LegalPage({ kind, locale }: { kind: LegalKind; locale: Locale }) {
  const doc = legal[kind][locale];
  const labels = legalLabels[locale];
  const tl = await getTranslations("landing");
  const updated = new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(
    new Date(legalUpdated[kind]),
  );

  return (
    <>
      <div aria-hidden="true" className="awning" />
      <article className="container-page pt-8 pb-24 md:pt-10">
        <Breadcrumbs
          label={tl("breadcrumb")}
          crumbs={[
            [tl("home"), localePath(locale)],
            [doc.title, localePath(locale, `/${kind}`)],
          ]}
        />
        <div className="mx-auto mt-10 max-w-[720px]">
          <h1 className="text-[clamp(34px,5vw,56px)] leading-[1.05] font-extrabold tracking-tight text-ink">
            {doc.title}
          </h1>
          <p className="mt-6 text-[15px] font-medium text-muted">
            {labels.updated}: <time dateTime={legalUpdated[kind]}>{updated}</time>
          </p>
          <p className="mt-6 text-[20px] leading-relaxed">{doc.intro}</p>

          <nav
            aria-label={labels.contents}
            className="mt-10 rounded-[18px] bg-leaf-tint px-6 py-5 text-ink"
          >
            <h2 className="text-[13px] font-semibold tracking-wider uppercase">
              {labels.contents}
            </h2>
            <ol className="mt-3 list-decimal space-y-1 pl-5 text-[16px] font-medium">
              {doc.sections.map((s, i) => (
                <li key={s.heading} className="pl-1 marker:text-leaf">
                  <a href={`#s${i + 1}`} className="underline-offset-4 hover:underline">
                    {s.heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          {doc.sections.map((s, i) => (
            <section key={s.heading} id={`s${i + 1}`} className="scroll-mt-24">
              <h2 className="mt-12 text-[28px] leading-tight font-bold tracking-tight text-ink">
                {i + 1}. {s.heading}
              </h2>
              {s.paragraphs?.map(paragraph)}
              {s.list && (
                <ul className="mt-5 list-disc space-y-2 pl-6 text-[18px]">
                  {s.list.map((item) => (
                    <li key={item} className="pl-1 leading-relaxed marker:text-leaf">
                      {linkify(item)}
                    </li>
                  ))}
                </ul>
              )}
              {s.after?.map(paragraph)}
            </section>
          ))}
        </div>
      </article>
    </>
  );
}
