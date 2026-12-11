import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import NextLink from "next/link";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { mdxComponents } from "@/components/mdx";
import { FinalCta } from "@/components/sections/final-cta";
import type { Locale } from "@/i18n/routing";
import { allPostParams, getPost, getPostLocales, getPostMeta } from "@/lib/blog";
import { article } from "@/lib/schema";
import { localePath, pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const dynamicParams = false;

export async function generateStaticParams() {
  return allPostParams();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const meta = await getPostMeta(slug, locale as Locale);
  if (!meta) return {};
  return pageMetadata({
    locale,
    path: `/blog/${slug}`,
    title: meta.title,
    description: meta.description,
    locales: await getPostLocales(slug),
    type: "article",
    publishedTime: meta.date,
    modifiedTime: meta.updated,
  });
}

export default async function BlogPost({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const post = await getPost(slug, locale as Locale);
  if (!post) notFound();
  const { meta, Content } = post;
  const [t, tl] = await Promise.all([getTranslations("blog"), getTranslations("landing")]);
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "long" });
  const path = `/blog/${slug}`;

  return (
    <>
      <JsonLd
        data={article({
          locale: locale as Locale,
          path,
          title: meta.title,
          description: meta.description,
          published: meta.date,
          updated: meta.updated,
          author: meta.author,
        })}
      />
      <div aria-hidden="true" className="awning" />
      <article className="container-page pt-8 pb-20 md:pt-10">
        <Breadcrumbs
          label={tl("breadcrumb")}
          crumbs={[
            [tl("home"), localePath(locale)],
            [t("title"), localePath(locale, "/blog")],
            [meta.title, localePath(locale, path)],
          ]}
        />
        <div className="mx-auto mt-10 max-w-[720px]">
          <h1 className="text-[clamp(34px,5vw,56px)] leading-[1.05] font-extrabold tracking-tight text-ink">
            {meta.title}
          </h1>
          <p className="mt-6 text-[15px] font-medium text-muted">
            {t("by", { author: meta.author })} ·{" "}
            <time dateTime={meta.date}>{date.format(new Date(meta.date))}</time>
            {meta.updated && (
              <> · {t("updated", { date: date.format(new Date(meta.updated)) })}</>
            )}{" "}
            · {t("readingTime", { minutes: meta.readingMinutes })}
          </p>
          <div className="mt-4">
            <Content components={mdxComponents} />
          </div>
          <NextLink
            href={localePath(locale, "/blog")}
            className="mt-14 inline-flex items-center gap-2 text-[15px] font-semibold text-leaf hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden />
            {t("allPosts")}
          </NextLink>
        </div>
      </article>
      <FinalCta />
    </>
  );
}
