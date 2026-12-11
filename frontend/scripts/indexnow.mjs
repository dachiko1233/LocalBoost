#!/usr/bin/env node
// Submit URLs to IndexNow (Bing and other participating engines).
//   INDEXNOW_KEY=… SITE_URL=https://example.com node scripts/indexnow.mjs            # whole sitemap
//   INDEXNOW_KEY=… SITE_URL=https://example.com node scripts/indexnow.mjs /en/blog/x  # specific paths
// The live site must serve the same key at /indexnow-key.txt (INDEXNOW_KEY on the frontend service).
const key = process.env.INDEXNOW_KEY?.trim();
const site = (process.env.SITE_URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "");
if (!key || !site) {
  console.error("Set INDEXNOW_KEY and SITE_URL (or NEXT_PUBLIC_SITE_URL).");
  process.exit(1);
}
const origin = new URL(site);

const keyRes = await fetch(`${site}/indexnow-key.txt`);
if (!keyRes.ok || (await keyRes.text()).trim() !== key) {
  console.error(`${site}/indexnow-key.txt does not serve INDEXNOW_KEY; deploy it first.`);
  process.exit(1);
}

let urls = process.argv.slice(2).map((p) => new URL(p, site).toString());
if (urls.length === 0) {
  const xml = await (await fetch(`${site}/sitemap.xml`)).text();
  urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
}
urls = urls.filter((u) => new URL(u).host === origin.host);
if (urls.length === 0) {
  console.error("No URLs to submit.");
  process.exit(1);
}

// IndexNow accepts up to 10,000 URLs per request.
for (let i = 0; i < urls.length; i += 10000) {
  const urlList = urls.slice(i, i + 10000);
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: origin.host,
      key,
      keyLocation: `${site}/indexnow-key.txt`,
      urlList,
    }),
  });
  console.log(`IndexNow: ${res.status} ${res.statusText} for ${urlList.length} URLs`);
  if (res.status >= 400) process.exit(1);
}
