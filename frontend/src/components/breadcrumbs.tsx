import { ChevronRight } from "lucide-react";
import NextLink from "next/link";
import { breadcrumbList } from "@/lib/schema";
import { JsonLd } from "./json-ld";

/** Visible trail plus BreadcrumbList JSON-LD. Crumbs are [label, locale-prefixed path]; last = current page. */
export function Breadcrumbs({ crumbs, label }: { crumbs: [string, string][]; label: string }) {
  return (
    <>
      <JsonLd data={breadcrumbList(crumbs)} />
      <nav aria-label={label} className="text-[14px] font-medium text-muted">
        <ol className="flex flex-wrap items-center gap-1.5">
          {crumbs.map(([name, path], i) => {
            const last = i === crumbs.length - 1;
            return (
              <li key={path} className="flex items-center gap-1.5">
                {last ? (
                  <span aria-current="page" className="text-ink">
                    {name}
                  </span>
                ) : (
                  <>
                    <NextLink
                      href={path}
                      className="underline-offset-4 hover:text-ink hover:underline"
                    >
                      {name}
                    </NextLink>
                    <ChevronRight className="size-3.5" aria-hidden />
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
