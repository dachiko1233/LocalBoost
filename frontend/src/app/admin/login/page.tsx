"use client";

import { MapPin } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Notice } from "@/components/admin/admin-ui";
import { adminApi } from "@/lib/admin-api";
import { site } from "@/lib/site";

const input =
  "h-12 w-full rounded-xl border border-line bg-surface px-4 text-[15px] text-ink outline-none focus:border-leaf focus:ring-2 focus:ring-leaf/20";

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      await adminApi.login(String(form.get("email")), String(form.get("password")));
      router.replace("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
      setBusy(false);
    }
  };

  return (
    <main className="relative grid min-h-dvh place-items-center bg-forest px-4 py-12">
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-3"
        style={{
          background:
            "repeating-linear-gradient(90deg, var(--color-clay) 0 18px, var(--color-paper) 18px 36px)",
        }}
      />
      <div className="w-full max-w-sm">
        <p className="mb-6 flex items-center justify-center gap-2 text-xl font-extrabold tracking-tight text-white">
          <MapPin className="size-5 text-wheat" strokeWidth={2.25} aria-hidden />
          {site.name}
        </p>
        <form onSubmit={submit} className="space-y-4 rounded-2xl bg-surface p-6 shadow-lift sm:p-8">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">Welcome back</h1>
            <p className="mt-1 text-sm text-muted">Log in to see your leads.</p>
          </div>
          {error && <Notice>{error}</Notice>}
          <label className="block space-y-1.5 text-sm font-medium">
            <span>Email</span>
            <input name="email" type="email" autoComplete="username" required className={input} />
          </label>
          <label className="block space-y-1.5 text-sm font-medium">
            <span>Password</span>
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className={input}
            />
          </label>
          <button
            type="submit"
            disabled={busy}
            className="h-12 w-full cursor-pointer rounded-xl bg-forest font-semibold text-white transition-colors hover:bg-leaf disabled:cursor-wait disabled:opacity-60"
          >
            {busy ? "Logging in…" : "Log in"}
          </button>
        </form>
      </div>
    </main>
  );
}
