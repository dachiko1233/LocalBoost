"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AdminShell,
  Avatar,
  formatDate,
  Notice,
  Skeleton,
  TimeAgo,
} from "@/components/admin/admin-ui";
import { adminApi, type Payments, UnauthorizedError } from "@/lib/admin-api";

const statusStyle: Record<string, string> = {
  active: "bg-leaf-tint text-leaf",
  pending: "bg-paper-2 text-body",
  on_hold: "bg-wheat/40 text-ink",
  past_due: "bg-wheat/40 text-ink",
  paused: "bg-paper-2 text-body",
  cancelled: "bg-clay/10 text-clay",
  failed: "bg-clay/10 text-clay",
  expired: "bg-paper-2 text-muted",
};

function money(cents: number, currency: string) {
  try {
    return new Intl.NumberFormat("en", { style: "currency", currency }).format(cents / 100);
  } catch {
    return `${(cents / 100).toFixed(2)} ${currency}`;
  }
}

/** Dodo Payments subscriptions and the latest webhook events, kept up to date by the webhook. */
export default function AdminPaymentsPage() {
  const router = useRouter();
  const [email, setEmail] = useState<string>();
  const [data, setData] = useState<Payments | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi
      .me()
      .then((r) => setEmail(r.email))
      .catch(() => {});
    adminApi
      .payments()
      .then(setData)
      .catch((err) => {
        if (err instanceof UnauthorizedError) router.replace("/admin/login");
        else setError(err instanceof Error ? err.message : "Something went wrong.");
      });
  }, [router]);

  const active = data?.subscriptions.filter((s) => s.status === "active") ?? [];
  const monthly = active.reduce<Record<string, number>>((acc, s) => {
    acc[s.currency] = (acc[s.currency] ?? 0) + s.amount;
    return acc;
  }, {});

  return (
    <AdminShell email={email}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href="/admin" className="text-sm font-medium text-muted hover:text-ink lg:hidden">
            ← Leads
          </Link>
          <h1 className="mt-0.5 text-3xl font-extrabold tracking-tight sm:text-4xl">Payments</h1>
          <p className="mt-1 max-w-xl text-sm text-muted">
            Subscriptions from Dodo Payments, updated automatically by its webhook. When a
            subscription becomes active, the lead with the same email is marked as a client.
          </p>
        </div>
        {data && (
          <p className="text-sm text-muted">
            <span className="text-2xl font-extrabold text-ink tabular-nums">{active.length}</span>{" "}
            active
            {Object.entries(monthly).map(([cur, cents]) => (
              <span key={cur}>
                {" · "}
                <span className="font-semibold text-ink">{money(cents, cur)}</span>/month before tax
              </span>
            ))}
          </p>
        )}
      </div>

      <div className="mt-6 space-y-10">
        {error && <Notice>{error}</Notice>}

        {!error && !data && (
          <div className="space-y-2">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-16" />
            ))}
          </div>
        )}

        {!error && data && data.subscriptions.length === 0 && (
          <div className="rounded-2xl border border-dashed border-line-strong bg-surface px-6 py-16 text-center">
            <p className="text-lg font-bold text-ink">No subscriptions yet</p>
            <p className="mx-auto mt-1 max-w-sm text-sm text-muted">
              When someone pays through a Dodo checkout link, their subscription will appear here.
            </p>
          </div>
        )}

        {!error && data && data.subscriptions.length > 0 && (
          <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
            {data.subscriptions.map((s) => (
              <li
                key={s.subscriptionId}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:px-5"
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <Avatar name={s.customerName || s.customerEmail} />
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink">
                      {s.customerName || s.customerEmail}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted">
                      <a href={`mailto:${s.customerEmail}`} className="hover:text-ink">
                        {s.customerEmail}
                      </a>
                      <span aria-hidden>·</span>
                      <span className="font-mono">{s.productId}</span>
                    </p>
                    <p className="mt-1 text-xs text-body">
                      {s.status === "cancelled" && s.cancelledAt
                        ? `Cancelled ${formatDate(s.cancelledAt)}`
                        : s.nextBillingDate
                          ? `Next payment ${formatDate(s.nextBillingDate)}`
                          : `Since ${formatDate(s.createdAt)}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 pl-12 sm:pl-0">
                  <span className="text-sm font-semibold text-ink tabular-nums">
                    {money(s.amount, s.currency)}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle[s.status] ?? "bg-paper-2 text-body"}`}
                  >
                    {s.status.replace("_", " ")}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}

        {!error && data && data.events.length > 0 && (
          <section aria-labelledby="events-title">
            <h2 id="events-title" className="text-lg font-bold text-ink">
              Latest webhook events
            </h2>
            <ul className="mt-3 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface text-sm">
              {data.events.map((e, i) => (
                <li key={i} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5">
                  <span className="font-mono text-ink">{e.type}</span>
                  {e.customerEmail && <span className="text-muted">{e.customerEmail}</span>}
                  <span className="ml-auto text-xs text-muted">
                    <TimeAgo iso={e.receivedAt} />
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </AdminShell>
  );
}
