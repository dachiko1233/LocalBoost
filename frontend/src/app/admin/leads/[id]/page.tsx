"use client";

import {
  ArrowLeft,
  ExternalLink,
  Globe,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AdminShell,
  Avatar,
  formatDate,
  issueLabel,
  languageName,
  Notice,
  Skeleton,
  statusLabel,
  statusTone,
  TimeAgo,
} from "@/components/admin/admin-ui";
import {
  adminApi,
  type LeadDetail,
  type LeadStatus,
  leadStatuses,
  UnauthorizedError,
} from "@/lib/admin-api";

const statusActive: Record<LeadStatus, string> = {
  new: "border-clay bg-clay text-white",
  contacted: "border-wheat bg-wheat text-ink",
  client: "border-leaf bg-leaf text-white",
  lost: "border-ink bg-ink text-white",
};

function scoreTone(score: number) {
  return score >= 70 ? "text-leaf" : score >= 40 ? "text-[#8a6900]" : "text-clay-dark";
}

export default function AdminLeadPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [email, setEmail] = useState<string>();
  const [lead, setLead] = useState<LeadDetail | null>(null);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  const [busy, setBusy] = useState(false);

  const fail = (err: unknown) => {
    if (err instanceof UnauthorizedError) router.replace("/admin/login");
    else setError(err instanceof Error ? err.message : "Something went wrong.");
  };

  useEffect(() => {
    adminApi
      .me()
      .then((r) => setEmail(r.email))
      .catch(() => {});
    adminApi
      .lead(id)
      .then((l) => {
        setLead(l);
        setNotes(l.notes);
      })
      .catch(fail);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const update = async (patch: { status?: LeadStatus; notes?: string }, message: string) => {
    setBusy(true);
    setError("");
    setSaved("");
    try {
      const l = await adminApi.updateLead(id, patch);
      setLead(l);
      setNotes(l.notes);
      setSaved(message);
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!lead) return;
    const ok = window.confirm(
      `Delete ${lead.name}'s data for good?\n\nThis can't be undone. Use it when someone asks you to erase their data (GDPR).`,
    );
    if (!ok) return;
    setBusy(true);
    try {
      await adminApi.deleteLead(id);
      router.replace("/admin");
    } catch (err) {
      fail(err);
      setBusy(false);
    }
  };

  const phoneDigits = lead?.phone?.replace(/[^\d]/g, "") ?? "";
  const notesChanged = lead !== null && notes !== lead.notes;
  const card = "rounded-2xl border border-line bg-surface p-5 sm:p-6";

  return (
    <AdminShell email={email}>
      <Link
        href="/admin"
        className="inline-flex h-9 items-center gap-1.5 rounded-lg pr-2 text-sm font-medium text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden />
        All leads
      </Link>

      {error && (
        <div className="mt-3">
          <Notice>{error}</Notice>
        </div>
      )}

      {!lead && !error && (
        <div className="mt-3 grid gap-5 lg:grid-cols-[1fr_340px]">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      )}

      {lead && (
        <>
          <header className="mt-3 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-4">
              <Avatar name={lead.businessName || lead.name} size="lg" />
              <div className="min-w-0">
                <h1 className="text-2xl font-extrabold tracking-tight break-words text-ink sm:text-3xl">
                  {lead.businessName || lead.name}
                </h1>
                <p className="mt-0.5 text-sm text-muted">
                  {lead.businessName && <span className="text-body">{lead.name} · </span>}
                  {lead.source === "audit" ? "Free check" : "Contact form"} ·{" "}
                  <TimeAgo iso={lead.createdAt} />
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {phoneDigits && (
                <a
                  href={`https://wa.me/${phoneDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-whatsapp px-4 text-sm font-semibold text-white transition-colors hover:bg-[#18723f]"
                >
                  <MessageCircle className="size-4" aria-hidden />
                  WhatsApp
                </a>
              )}
              <a
                href={`mailto:${lead.email}`}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-forest px-4 text-sm font-semibold text-white transition-colors hover:bg-leaf"
              >
                <Mail className="size-4" aria-hidden />
                Email
              </a>
              {lead.phone && (
                <a
                  href={`tel:${lead.phone}`}
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-line-strong bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:border-ink/40"
                >
                  <Phone className="size-4" aria-hidden />
                  Call
                </a>
              )}
            </div>
          </header>

          <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_340px]">
            <div className="space-y-5">
              <section className={card} aria-labelledby="status-h">
                <div className="flex items-center justify-between gap-3">
                  <h2 id="status-h" className="font-bold text-ink">
                    Status
                  </h2>
                  <p className="text-xs text-muted">
                    Updated <TimeAgo iso={lead.updatedAt} />
                  </p>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {leadStatuses.map((s) => {
                    const active = lead.status === s;
                    return (
                      <button
                        key={s}
                        type="button"
                        disabled={busy || active}
                        aria-pressed={active}
                        onClick={() => update({ status: s }, `Marked as ${statusLabel[s]}.`)}
                        className={`inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition-colors disabled:cursor-default ${
                          active
                            ? statusActive[s]
                            : "border-line bg-surface text-body hover:border-line-strong hover:bg-paper-2"
                        }`}
                      >
                        {!active && (
                          <span
                            className={`size-2 rounded-full ${statusTone[s].dot}`}
                            aria-hidden
                          />
                        )}
                        {statusLabel[s]}
                      </button>
                    );
                  })}
                </div>
                <p
                  role="status"
                  aria-live="polite"
                  className="text-sm font-medium text-leaf not-empty:mt-3"
                >
                  {saved}
                </p>
              </section>

              {lead.message && (
                <section className={card}>
                  <h2 className="font-bold text-ink">Their message</h2>
                  <blockquote className="mt-3 border-l-4 border-wheat pl-4 whitespace-pre-wrap break-words text-ink">
                    {lead.message}
                  </blockquote>
                </section>
              )}

              {lead.audit && (
                <section className={card}>
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h2 className="font-bold text-ink">Free check result</h2>
                      <p className="text-xs text-muted">{formatDate(lead.audit.createdAt)}</p>
                    </div>
                    <p className="leading-none">
                      <span
                        className={`text-5xl font-extrabold tracking-tight tabular-nums ${scoreTone(lead.audit.score)}`}
                      >
                        {lead.audit.score}
                      </span>
                      <span className="ml-1 text-sm font-medium text-muted">/ 100</span>
                    </p>
                  </div>
                  <div
                    className="mt-4 h-2 overflow-hidden rounded-full bg-paper-2"
                    role="img"
                    aria-label={`Score ${lead.audit.score} out of 100`}
                  >
                    <div
                      className={`h-full rounded-full ${
                        lead.audit.score >= 70
                          ? "bg-leaf"
                          : lead.audit.score >= 40
                            ? "bg-wheat"
                            : "bg-clay"
                      }`}
                      style={{ width: `${lead.audit.score}%` }}
                    />
                  </div>
                  {lead.audit.issues.length > 0 ? (
                    <>
                      <h3 className="mt-5 text-xs font-semibold tracking-wider text-muted uppercase">
                        What to fix · your pitch
                      </h3>
                      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                        {lead.audit.issues.map((code) => (
                          <li
                            key={code}
                            className="flex items-center gap-2.5 rounded-xl bg-clay-tint/60 px-3 py-2.5 text-sm font-medium text-ink"
                          >
                            <span className="size-1.5 shrink-0 rounded-full bg-clay" aria-hidden />
                            {issueLabel[code] ?? code}
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <p className="mt-4 text-sm">No problems found.</p>
                  )}
                  <a
                    href={lead.audit.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-leaf hover:underline"
                  >
                    Open their Google Maps listing
                    <ExternalLink className="size-3.5" aria-hidden />
                  </a>
                </section>
              )}

              <section className={card}>
                <label htmlFor="notes" className="font-bold text-ink">
                  Notes
                </label>
                <p className="text-xs text-muted">Private. Only you see these.</p>
                <textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => {
                    setNotes(e.target.value);
                    setSaved("");
                  }}
                  maxLength={5000}
                  rows={5}
                  placeholder="e.g. Called Monday, wants the Grow plan, follow up Friday"
                  className="mt-3 w-full resize-y rounded-xl border border-line bg-[#fffdf3] p-3.5 text-sm leading-relaxed text-ink outline-none focus:border-leaf focus:ring-2 focus:ring-leaf/20"
                />
                <div className="mt-2 flex justify-end">
                  <button
                    type="button"
                    disabled={busy || !notesChanged}
                    onClick={() => update({ notes }, "Notes saved.")}
                    className="h-10 cursor-pointer rounded-xl bg-forest px-5 text-sm font-semibold text-white transition-colors hover:bg-leaf disabled:cursor-default disabled:opacity-40"
                  >
                    Save notes
                  </button>
                </div>
              </section>
            </div>

            <aside className="space-y-5">
              <section className={card}>
                <h2 className="font-bold text-ink">Details</h2>
                <dl className="mt-4 space-y-4 text-sm">
                  <Detail icon={Mail} label="Email">
                    <a href={`mailto:${lead.email}`} className="break-all hover:underline">
                      {lead.email}
                    </a>
                  </Detail>
                  <Detail icon={Phone} label="Phone">
                    {lead.phone ? (
                      <a href={`tel:${lead.phone}`} className="tabular-nums hover:underline">
                        {lead.phone}
                      </a>
                    ) : (
                      <span className="text-muted">Not given</span>
                    )}
                  </Detail>
                  <Detail icon={Globe} label="Speaks">
                    {languageName[lead.locale] ?? lead.locale}
                  </Detail>
                  <Detail icon={ShieldCheck} label="Consent given">
                    {formatDate(lead.consentAt)}
                  </Detail>
                </dl>
              </section>

              <section className="rounded-2xl border border-clay/25 bg-surface p-5 sm:p-6">
                <h2 className="font-bold text-ink">Delete data</h2>
                <p className="mt-1 text-sm text-muted">
                  Erases this person&apos;s details for good. Use it when they ask (GDPR).
                </p>
                <button
                  type="button"
                  disabled={busy}
                  onClick={remove}
                  className="mt-4 inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-clay/40 px-4 text-sm font-semibold text-clay-dark transition-colors hover:bg-clay-tint"
                >
                  <Trash2 className="size-4" aria-hidden />
                  Delete lead
                </button>
              </section>
            </aside>
          </div>
        </>
      )}
    </AdminShell>
  );
}

function Detail({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof Mail;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-paper-2 text-muted">
        <Icon className="size-4" aria-hidden />
      </span>
      <div className="min-w-0">
        <dt className="text-xs text-muted">{label}</dt>
        <dd className="mt-0.5 font-medium text-ink">{children}</dd>
      </div>
    </div>
  );
}
