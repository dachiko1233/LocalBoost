"use client";

import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AdminShell,
  Avatar,
  issueLabel,
  Notice,
  ScoreBadge,
  Skeleton,
  TimeAgo,
} from "@/components/admin/admin-ui";
import { adminApi, type AuditList, UnauthorizedError } from "@/lib/admin-api";

/** Every free check run on the site: the business name the visitor typed, their score and a Maps link. */
export default function AdminChecksPage() {
  const router = useRouter();
  const [email, setEmail] = useState<string>();
  const [page, setPage] = useState(1);
  const [data, setData] = useState<AuditList | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi
      .me()
      .then((r) => setEmail(r.email))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let live = true;
    adminApi
      .audits(page)
      .then((r) => {
        if (!live) return;
        setData(r);
        setError("");
      })
      .catch((err) => {
        if (!live) return;
        if (err instanceof UnauthorizedError) router.replace("/admin/login");
        else setError(err instanceof Error ? err.message : "Something went wrong.");
      });
    return () => {
      live = false;
    };
  }, [page, router]);

  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <AdminShell email={email}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href="/admin" className="text-sm font-medium text-muted hover:text-ink lg:hidden">
            ← Leads
          </Link>
          <h1 className="mt-0.5 text-3xl font-extrabold tracking-tight sm:text-4xl">Free checks</h1>
          <p className="mt-1 max-w-xl text-sm text-muted">
            Every business that ran the free check, saved automatically, even if they didn&apos;t
            leave their details. Open the Maps link to find their phone and website.
          </p>
        </div>
        {data && (
          <p className="text-sm text-muted">
            <span className="text-2xl font-extrabold text-ink tabular-nums">{data.total}</span>{" "}
            checks
          </p>
        )}
      </div>

      <div className="mt-6">
        {error && <Notice>{error}</Notice>}

        {!error && !data && (
          <div className="space-y-2">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-16" />
            ))}
          </div>
        )}

        {!error && data && data.audits.length === 0 && (
          <div className="rounded-2xl border border-dashed border-line-strong bg-surface px-6 py-16 text-center">
            <p className="text-lg font-bold text-ink">No checks yet</p>
            <p className="mx-auto mt-1 max-w-sm text-sm text-muted">
              When someone types their business name into the free check, it will appear here.
            </p>
          </div>
        )}

        {!error && data && data.audits.length > 0 && (
          <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
            {data.audits.map((a) => {
              const name = a.typedName || "Name not saved";
              return (
                <li
                  key={a.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:px-5"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <Avatar name={a.typedName || "?"} />
                    <div className="min-w-0">
                      <p
                        className={`truncate font-semibold ${a.typedName ? "text-ink" : "text-muted italic"}`}
                      >
                        {name}
                      </p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted">
                        {a.typedCity && <span>{a.typedCity}</span>}
                        {a.typedCity && <span aria-hidden>·</span>}
                        <span className="uppercase">{a.locale}</span>
                        <span aria-hidden>·</span>
                        <TimeAgo iso={a.createdAt} />
                      </p>
                      {a.issues.length > 0 && (
                        <p className="mt-1.5 text-xs text-body">
                          {a.issues.map((i) => issueLabel[i] ?? i).join(" · ")}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 pl-12 sm:pl-0">
                    <ScoreBadge score={a.score} />
                    <a
                      href={a.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line-strong px-3 text-sm font-semibold whitespace-nowrap text-ink transition-colors hover:border-ink/40"
                    >
                      Google Maps
                      <ExternalLink className="size-3.5" aria-hidden />
                    </a>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {data && pages > 1 && (
          <nav
            aria-label="Pages"
            className="mt-4 flex items-center justify-between text-sm text-muted"
          >
            <span>
              Page {page} of {pages}
            </span>
            <div className="flex gap-2">
              {(
                [
                  ["Previous page", page <= 1, -1, ChevronLeft],
                  ["Next page", page >= pages, 1, ChevronRight],
                ] as const
              ).map(([label, disabled, step, Icon]) => (
                <button
                  key={label}
                  type="button"
                  aria-label={label}
                  disabled={disabled}
                  onClick={() => setPage((p) => p + step)}
                  className="grid size-9 cursor-pointer place-items-center rounded-xl border border-line bg-surface text-ink transition-colors hover:border-line-strong disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Icon className="size-4" />
                </button>
              ))}
            </div>
          </nav>
        )}
      </div>
    </AdminShell>
  );
}
