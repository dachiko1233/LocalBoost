"use client";

import { ChevronLeft, ChevronRight, Columns3, Download, List, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import {
  AdminShell,
  Avatar,
  Notice,
  ScoreBadge,
  Skeleton,
  StatusBadge,
  statusLabel,
  statusTone,
  TimeAgo,
} from "@/components/admin/admin-ui";
import {
  adminApi,
  type LeadList,
  type LeadListItem,
  type LeadStatus,
  leadStatuses,
  UnauthorizedError,
} from "@/lib/admin-api";

type View = "list" | "board";
const filters = ["", ...leadStatuses] as const;

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

const noSubscribe = () => () => {};

function readView(): View {
  try {
    return localStorage.getItem("lb-admin-view") === "board" ? "board" : "list";
  } catch {
    return "list";
  }
}

export default function AdminLeadsPage() {
  const router = useRouter();
  const [email, setEmail] = useState<string>();
  // Remembered per browser; the server render always starts with the list.
  const storedView = useSyncExternalStore(noSubscribe, readView, () => "list" as View);
  const [chosenView, setView] = useState<View | null>(null);
  const view = chosenView ?? storedView;
  // Uses the viewer's clock, so it is only known in the browser.
  const hello = useSyncExternalStore(noSubscribe, greeting, () => "Hello");
  const [status, setStatus] = useState<string>("");
  const [query, setQuery] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<LeadList | null>(null);
  const [board, setBoard] = useState<Record<LeadStatus, LeadListItem[]> | null>(null);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    adminApi
      .me()
      .then((r) => setEmail(r.email))
      .catch(() => {});
  }, []);

  const fail = useCallback(
    (err: unknown) => {
      if (err instanceof UnauthorizedError) router.replace("/admin/login");
      else setError(err instanceof Error ? err.message : "Something went wrong.");
    },
    [router],
  );

  // List view: one filtered, paged request (also gives the counts for the stat cards).
  useEffect(() => {
    let live = true;
    adminApi
      .leads({ status: view === "board" ? "" : status, q, page: view === "board" ? 1 : page })
      .then((r) => {
        if (!live) return;
        setData(r);
        setError("");
      })
      .catch((e) => live && fail(e));
    return () => {
      live = false;
    };
  }, [view, status, q, page, reload, fail]);

  // Board view: one request per column.
  useEffect(() => {
    if (view !== "board") return;
    let live = true;
    Promise.all(leadStatuses.map((s) => adminApi.leads({ status: s, q, page: 1 })))
      .then((res) => {
        if (!live) return;
        setBoard(
          Object.fromEntries(leadStatuses.map((s, i) => [s, res[i]?.leads ?? []])) as Record<
            LeadStatus,
            LeadListItem[]
          >,
        );
      })
      .catch((e) => live && fail(e));
    return () => {
      live = false;
    };
  }, [view, q, reload, fail]);

  const switchView = (v: View) => {
    setView(v);
    try {
      localStorage.setItem("lb-admin-view", v);
    } catch {}
  };

  const move = async (lead: LeadListItem, to: LeadStatus) => {
    // Optimistic: move the card right away, then confirm with the server.
    setBoard((b) =>
      b
        ? {
            ...b,
            [lead.status]: b[lead.status].filter((l) => l.id !== lead.id),
            [to]: [{ ...lead, status: to }, ...b[to]],
          }
        : b,
    );
    try {
      await adminApi.updateLead(lead.id, { status: to });
    } catch (e) {
      fail(e);
    }
    setReload((n) => n + 1);
  };

  const counts = data?.counts;
  const conversion =
    counts && counts.all > 0 ? Math.round((counts.client / counts.all) * 100) : null;
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <AdminShell email={email}>
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted">{hello}</p>
          <h1 className="mt-0.5 text-3xl font-extrabold tracking-tight sm:text-4xl">Leads</h1>
          <Link
            href="/admin/checks"
            className="mt-1 inline-block text-sm font-medium text-leaf underline-offset-2 hover:underline lg:hidden"
          >
            Free checks →
          </Link>
        </div>
        <a
          href={adminApi.exportUrl}
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-line-strong bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:border-ink/40"
        >
          <Download className="size-4" aria-hidden />
          Export CSV
        </a>
      </div>

      {/* Stats */}
      <dl className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          label="Waiting for reply"
          value={counts?.new}
          hint="Status: New"
          accent="bg-clay"
          highlight={!!counts?.new}
        />
        <Stat
          label="Contacted"
          value={counts?.contacted}
          hint="In conversation"
          accent="bg-wheat"
        />
        <Stat label="Clients" value={counts?.client} hint="Signed up" accent="bg-leaf" />
        <Stat
          label="Conversion"
          value={conversion === null ? undefined : `${conversion}%`}
          hint={counts ? `${counts.client} of ${counts.all} leads` : ""}
          accent="bg-forest"
        />
      </dl>

      {/* Toolbar */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center">
          <div
            role="group"
            aria-label="View"
            className="inline-flex rounded-xl border border-line bg-surface p-1"
          >
            {(
              [
                ["list", "List", List],
                ["board", "Board", Columns3],
              ] as const
            ).map(([v, label, Icon]) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => switchView(v)}
                className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-sm font-semibold transition-colors ${
                  view === v ? "bg-forest text-white" : "text-body hover:bg-paper-2"
                }`}
              >
                <Icon className="size-4" aria-hidden />
                {label}
              </button>
            ))}
          </div>
        </div>

        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            setQ(query.trim());
            setPage(1);
          }}
          className="relative w-full sm:w-80"
        >
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (e.target.value === "") {
                setQ("");
                setPage(1);
              }
            }}
            placeholder="Search name, business, email, phone"
            aria-label="Search leads"
            className="h-11 w-full rounded-xl border border-line bg-surface pr-4 pl-10 text-sm outline-none focus:border-leaf focus:ring-2 focus:ring-leaf/20"
          />
        </form>
      </div>

      {view === "list" && (
        <div role="group" aria-label="Filter by status" className="mt-4 flex flex-wrap gap-1.5">
          {filters.map((f) => {
            const active = status === f;
            const count = counts?.[f || "all"];
            return (
              <button
                key={f || "all"}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setStatus(f);
                  setPage(1);
                }}
                className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors ${
                  active
                    ? "border-ink bg-ink text-white"
                    : "border-line bg-surface text-body hover:border-line-strong"
                }`}
              >
                {f && <span className={`size-1.5 rounded-full ${statusTone[f].dot}`} aria-hidden />}
                {f ? statusLabel[f] : "All"}
                {count !== undefined && (
                  <span className={`tabular-nums ${active ? "text-white/65" : "text-muted"}`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-4">
        {error && <Notice>{error}</Notice>}

        {view === "list" && !error && (
          <ListView
            data={data}
            filtered={!!(q || status)}
            onOpen={(id) => router.push(`/admin/leads/${id}`)}
          />
        )}
        {view === "board" && !error && <BoardView board={board} onMove={move} />}

        {view === "list" && data && pages > 1 && (
          <nav
            aria-label="Pages"
            className="mt-4 flex items-center justify-between text-sm text-muted"
          >
            <span>
              Page {page} of {pages} · {data.total} leads
            </span>
            <div className="flex gap-2">
              <PageButton
                label="Previous page"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                <ChevronLeft className="size-4" />
              </PageButton>
              <PageButton
                label="Next page"
                disabled={page >= pages}
                onClick={() => setPage((p) => p + 1)}
              >
                <ChevronRight className="size-4" />
              </PageButton>
            </div>
          </nav>
        )}
      </div>
    </AdminShell>
  );
}

function Stat({
  label,
  value,
  hint,
  accent,
  highlight = false,
}: {
  label: string;
  value: number | string | undefined;
  hint: string;
  accent: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border p-4 sm:p-5 ${
        highlight ? "border-clay/30 bg-surface" : "border-line bg-surface"
      }`}
    >
      <span className={`absolute inset-y-0 left-0 w-1 ${accent}`} aria-hidden />
      <dt className="text-[13px] font-medium text-muted">{label}</dt>
      <dd className="mt-1 text-3xl font-extrabold tracking-tight text-ink tabular-nums">
        {value ?? <Skeleton className="mt-1 h-8 w-12" />}
      </dd>
      <dd className="mt-0.5 truncate text-xs text-muted">{hint}</dd>
    </div>
  );
}

function PageButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-label={label}
      className="inline-flex size-10 cursor-pointer items-center justify-center rounded-xl border border-line bg-surface hover:border-line-strong disabled:cursor-default disabled:opacity-40"
    >
      {children}
    </button>
  );
}

function Empty({ filtered }: { filtered: boolean }) {
  return (
    <div className="rounded-2xl border border-dashed border-line-strong bg-surface px-6 py-16 text-center">
      <p className="text-lg font-bold text-ink">{filtered ? "Nothing matches" : "No leads yet"}</p>
      <p className="mx-auto mt-1 max-w-sm text-sm text-muted">
        {filtered
          ? "Try another search or status."
          : "When someone sends their details from the website, they'll appear here."}
      </p>
    </div>
  );
}

function ListView({
  data,
  filtered,
  onOpen,
}: {
  data: LeadList | null;
  filtered: boolean;
  onOpen: (id: string) => void;
}) {
  if (!data)
    return (
      <div className="space-y-2">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-16" />
        ))}
      </div>
    );
  if (data.leads.length === 0) return <Empty filtered={filtered} />;

  return (
    <>
      {/* Phones: cards */}
      <ul className="space-y-2 md:hidden">
        {data.leads.map((l) => (
          <li key={l.id}>
            <Link
              href={`/admin/leads/${l.id}`}
              className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-line-strong"
            >
              <Avatar name={l.businessName || l.name} />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="truncate font-semibold text-ink">{l.businessName || l.name}</p>
                  <StatusBadge status={l.status} />
                </div>
                <p className="truncate text-sm text-muted">
                  {l.businessName ? `${l.name} · ` : ""}
                  {l.email}
                </p>
                <p className="mt-2 flex items-center gap-2 text-xs text-muted">
                  <TimeAgo iso={l.createdAt} />
                  <span aria-hidden>·</span>
                  <span>{l.source === "audit" ? "Free check" : "Contact form"}</span>
                  {l.auditScore !== null && <ScoreBadge score={l.auditScore} />}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      {/* Desktop: table */}
      <div className="hidden overflow-hidden rounded-2xl border border-line bg-surface md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-xs text-muted">
            <tr>
              <th className="px-5 py-3 font-semibold">Lead</th>
              <th className="px-4 py-3 font-semibold">Contact</th>
              <th className="px-4 py-3 font-semibold">From</th>
              <th className="px-4 py-3 font-semibold">Score</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-5 py-3 text-right font-semibold">Received</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {data.leads.map((l) => (
              <tr
                key={l.id}
                onClick={() => onOpen(l.id)}
                className="group cursor-pointer transition-colors hover:bg-paper-2/60"
              >
                <td className="max-w-72 px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <Avatar name={l.businessName || l.name} />
                    <div className="min-w-0">
                      <Link
                        href={`/admin/leads/${l.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="block truncate font-semibold text-ink group-hover:underline"
                      >
                        {l.businessName || l.name}
                      </Link>
                      {l.businessName && (
                        <span className="block truncate text-muted">{l.name}</span>
                      )}
                    </div>
                  </div>
                </td>
                <td className="max-w-60 px-4 py-3.5">
                  <span className="block truncate text-ink">{l.email}</span>
                  {l.phone && <span className="block text-muted tabular-nums">{l.phone}</span>}
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap text-body">
                  {l.source === "audit" ? "Free check" : "Contact form"}
                </td>
                <td className="px-4 py-3.5">
                  <ScoreBadge score={l.auditScore} />
                </td>
                <td className="px-4 py-3.5">
                  <StatusBadge status={l.status} />
                </td>
                <td className="px-5 py-3.5 text-right whitespace-nowrap text-muted">
                  <TimeAgo iso={l.createdAt} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function BoardView({
  board,
  onMove,
}: {
  board: Record<LeadStatus, LeadListItem[]> | null;
  onMove: (lead: LeadListItem, to: LeadStatus) => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {leadStatuses.map((s) => {
        const items = board?.[s];
        return (
          <section
            key={s}
            aria-label={statusLabel[s]}
            className="flex min-h-48 flex-col rounded-2xl bg-line/45 p-2"
          >
            <header className="flex items-center justify-between px-2 pt-1.5 pb-2.5">
              <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
                <span className={`size-2 rounded-full ${statusTone[s].dot}`} aria-hidden />
                {statusLabel[s]}
              </h2>
              <span className="rounded-full bg-surface px-2 py-0.5 text-xs font-semibold text-muted tabular-nums">
                {items?.length ?? "…"}
              </span>
            </header>
            <ul className="space-y-2">
              {!items && [0, 1].map((i) => <Skeleton key={i} className="h-24 bg-surface/70" />)}
              {items?.length === 0 && (
                <li className="rounded-xl border border-dashed border-line-strong px-3 py-6 text-center text-xs text-muted">
                  Empty
                </li>
              )}
              {items?.map((l) => (
                <li
                  key={l.id}
                  className="rounded-xl border border-line bg-surface p-3 shadow-soft transition-shadow hover:shadow-lift"
                >
                  <Link href={`/admin/leads/${l.id}`} className="flex items-start gap-2.5">
                    <Avatar name={l.businessName || l.name} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink hover:underline">
                        {l.businessName || l.name}
                      </p>
                      <p className="truncate text-xs text-muted">
                        {l.businessName ? l.name : l.email}
                      </p>
                    </div>
                  </Link>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-xs whitespace-nowrap text-muted">
                      <TimeAgo iso={l.createdAt} />
                      {l.auditScore !== null && <ScoreBadge score={l.auditScore} />}
                    </span>
                    <label className="sr-only" htmlFor={`move-${l.id}`}>
                      Move {l.businessName || l.name} to
                    </label>
                    <select
                      id={`move-${l.id}`}
                      value={l.status}
                      onChange={(e) => onMove(l, e.target.value as LeadStatus)}
                      className="h-8 cursor-pointer rounded-lg border border-line bg-paper-2/60 px-2 text-xs font-medium text-ink outline-none hover:border-line-strong focus:border-leaf"
                    >
                      {leadStatuses.map((o) => (
                        <option key={o} value={o}>
                          {o === s ? statusLabel[o] : `→ ${statusLabel[o]}`}
                        </option>
                      ))}
                    </select>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
