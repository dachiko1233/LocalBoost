import { site } from "@/lib/site";

// Phase 0 placeholder. The real landing page (brief §6) is built in Phase 2.
export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[1200px] flex-col justify-center px-6">
      <h1 className="text-4xl font-extrabold tracking-tight text-ink">{site.name}</h1>
      <p className="mt-3 text-body">Scaffold is running. Landing page arrives in Phase 2.</p>
    </main>
  );
}
