import NextLink from "next/link";
import type { ComponentProps } from "react";

/** Element styles for MDX posts. Internal links ("/…") go through next/link. */
export const mdxComponents = {
  h2: (p: ComponentProps<"h2">) => (
    <h2 className="mt-12 text-[28px] leading-tight font-bold tracking-tight text-ink" {...p} />
  ),
  h3: (p: ComponentProps<"h3">) => <h3 className="mt-8 text-[22px] font-bold text-ink" {...p} />,
  p: (p: ComponentProps<"p">) => <p className="mt-5 text-[18px] leading-relaxed" {...p} />,
  ul: (p: ComponentProps<"ul">) => (
    <ul className="mt-5 list-disc space-y-2 pl-6 text-[18px]" {...p} />
  ),
  ol: (p: ComponentProps<"ol">) => (
    <ol className="mt-5 list-decimal space-y-3 pl-6 text-[18px]" {...p} />
  ),
  li: (p: ComponentProps<"li">) => <li className="pl-1 leading-relaxed marker:text-leaf" {...p} />,
  strong: (p: ComponentProps<"strong">) => <strong className="font-semibold text-ink" {...p} />,
  blockquote: (p: ComponentProps<"blockquote">) => (
    <blockquote
      className="mt-6 rounded-[18px] bg-leaf-tint px-6 py-1 text-ink [&>p]:mt-4 [&>p]:mb-4 [&>p]:text-[18px] [&>p]:font-medium"
      {...p}
    />
  ),
  a: ({ href = "", ...p }: ComponentProps<"a">) => {
    const cls =
      "font-semibold text-leaf underline decoration-leaf/30 underline-offset-4 hover:decoration-leaf";
    return href.startsWith("/") ? (
      <NextLink href={href} className={cls} {...p} />
    ) : (
      <a href={href} className={cls} target="_blank" rel="noopener noreferrer" {...p} />
    );
  },
};
