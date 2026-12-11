import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import NextLink from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/breadcrumbs";
import type { Locale } from "@/i18n/routing";
import { listPosts } from "@/lib/blog";
import { localePath, pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "blog" });
  return pageMetadata({
    locale,
    path: "/blog",
    title: t("metaTitle"),
    description: t("description"),
  });
}

export default async function BlogIndex({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, tl, posts] = await Promise.all([
    getTranslations("blog"),
    getTranslations("landing"),
    listPosts(locale as Locale),
  ]);
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "long" });

  return (
    <>
      <div aria-hidden="true" className="awning" />
      <section className="container-page pt-8 pb-24 md:pt-10">
        <Breadcrumbs
          label={tl("breadcrumb")}
          crumbs={[
            [tl("home"), localePath(locale)],
            [t("title"), localePath(locale, "/blog")],
          ]}
        />
        <h1 className="h1 mt-10 text-ink">{t("title")}</h1>
        <p className="mt-6 max-w-[600px] text-xl">{t("intro")}</p>

        {posts.length === 0 ? (
          <p className="mt-14 text-lg">{t("empty")}</p>
        ) : (
          <ul className="mt-14 grid gap-5 md:grid-cols-2">
            {posts.map((post) => (
              <li key={post.slug}>
                <article className="group relative flex h-full flex-col rounded-[28px] bg-paper-2 p-7 transition-colors hover:bg-leaf-tint sm:p-9">
                  <p className="text-[14px] font-medium text-muted">
                    <time dateTime={post.date}>{date.format(new Date(post.date))}</time> ·{" "}
                    {t("readingTime", { minutes: post.readingMinutes })}
                  </p>
                  <h2 className="mt-4 text-[26px] leading-tight font-bold tracking-tight text-ink">
                    <NextLink
                      href={localePath(locale, `/blog/${post.slug}`)}
                      className="after:absolute after:inset-0 after:rounded-[28px]"
                    >
                      {post.title}
                    </NextLink>
                  </h2>
                  <p className="mt-3 flex-1 text-[16px]">{post.description}</p>
                  <span className="mt-6 inline-flex items-center gap-2 text-[15px] font-semibold text-leaf">
                    {t("readMore")}
                    <ArrowRight
                      className="size-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </span>
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
