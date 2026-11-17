import { Check, Info, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { eyebrow, section } from "@/lib/ui";

export function BeforeAfter() {
  const t = useTranslations("beforeAfter");
  const before = t.raw("before.items") as string[];
  const after = t.raw("after.items") as string[];

  return (
    <section className={section} aria-labelledby="ba-title">
      <div className="container-page">
        <p className={eyebrow}>{t("eyebrow")}</p>
        <h2 id="ba-title" className="h2 mt-4">
          {t("title")}
        </h2>
        <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-terracotta-tint px-3.5 py-1.5 text-sm font-semibold text-terracotta">
          <Info className="size-4" aria-hidden />
          {t("label")}
        </p>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <Card
            title={t("before.title")}
            scoreLabel={t("scoreLabel")}
            score={38}
            items={before}
            good={false}
          />
          <Card
            title={t("after.title")}
            scoreLabel={t("scoreLabel")}
            score={86}
            items={after}
            good
          />
        </div>
      </div>
    </section>
  );
}

function Card(props: {
  title: string;
  scoreLabel: string;
  score: number;
  items: string[];
  good: boolean;
}) {
  const { title, scoreLabel, score, items, good } = props;
  return (
    <article className="rounded-[24px] border border-line bg-surface p-7">
      <div className="flex items-center justify-between gap-4">
        <h3 className="text-2xl font-extrabold tracking-tight">{title}</h3>
        <ScoreRing score={score} label={scoreLabel} good={good} />
      </div>
      <ul className="mt-6 grid gap-3">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-3">
            <span
              className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full ${
                good ? "bg-[#dcefe3] text-whatsapp" : "bg-terracotta-tint text-terracotta"
              }`}
            >
              {good ? (
                <Check className="size-4" aria-hidden />
              ) : (
                <X className="size-4" aria-hidden />
              )}
            </span>
            <span className="text-ink">{item}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}

function ScoreRing({ score, label, good }: { score: number; label: string; good: boolean }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <div className="flex items-center gap-3">
      <span className="hidden text-right text-[13px] font-medium text-muted sm:block">{label}</span>
      <svg viewBox="0 0 80 80" className="size-20" role="img" aria-label={`${label}: ${score}/100`}>
        <circle cx="40" cy="40" r={r} fill="none" stroke="var(--color-line)" strokeWidth="7" />
        <circle
          cx="40"
          cy="40"
          r={r}
          fill="none"
          stroke={good ? "var(--color-whatsapp)" : "var(--color-terracotta)"}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={`${(score / 100) * c} ${c}`}
          transform="rotate(-90 40 40)"
        />
        <text x="40" y="46" textAnchor="middle" className="fill-ink text-[20px] font-extrabold">
          {score}
        </text>
      </svg>
    </div>
  );
}
