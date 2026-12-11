// llms.txt (https://llmstxt.org): a plain-language map of the site for AI assistants.
import { cities, industries } from "@/content/landing";
import en from "@/messages/en.json";
import { allPostParams, getPostMeta } from "@/lib/blog";
import { currency, plans } from "@/lib/pricing";
import { absoluteUrl } from "@/lib/seo";
import { site } from "@/lib/site";

export const dynamic = "force-static";

export async function GET() {
  const posts = (await allPostParams()).filter((p) => p.locale === "en");
  const metas = await Promise.all(posts.map((p) => getPostMeta(p.slug, "en")));
  const planLines = plans
    .filter((p) => p.price !== null)
    .map((p) => {
      const t = en.pricing.plans[p.id];
      return `- ${t.name}: ${p.price} ${currency}/${p.billing === "monthly" ? "month" : "one-off"}. ${t.description}`;
    });

  const body = [
    `# ${site.name}`,
    "",
    `> ${en.meta.description}`,
    "",
    "Service area: " +
      cities.map((c) => c.name.en).join(", ") +
      " (Cyprus). Languages: English, Greek, Russian.",
    "",
    "## Services",
    ...Object.values(en.services.items).map((s) => `- ${s.title}: ${s.body}`),
    "",
    "## Plans",
    ...planLines,
    "",
    "## Pages",
    `- [Home](${absoluteUrl("/en")}): services, pricing, FAQ`,
    ...cities.map((c) => `- [${c.name.en}](${absoluteUrl(`/en/cities/${c.slug}`)})`),
    ...industries.map((i) => `- [${i.name.en}](${absoluteUrl(`/en/industries/${i.slug}`)})`),
    "",
    "## Articles",
    ...metas.flatMap((m) =>
      m ? [`- [${m.title}](${absoluteUrl(`/en/blog/${m.slug}`)}): ${m.description}`] : [],
    ),
    "",
    "## FAQ",
    ...en.faq.items.map((i) => `- ${i.q} ${i.a}`),
    "",
    "Greek and Russian versions: replace /en with /el or /ru.",
    "",
  ].join("\n");

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
