# SEO audit: RankingLocal (localhost:3000), 2026-12-13

**Scope:** the 45 URLs in the sitemap (15 pages × en/el/ru) plus `/en/audit` and `/en/thanks`, checked from the
local production build (Docker `localboost-app-frontend-1`) and the source in `frontend/src`.

**Not covered:** the plugin's Python runtime and Chromium were not ready (`/seo setup` stalled in `pip install`),
so there are no screenshots, Lighthouse or Core Web Vitals results. Backlinks, keyword/SERP research and Google
Business Profile checks also need a public domain, so they were skipped for localhost.

**Business type:** local-service agency (Cyprus: Limassol, Nicosia, Larnaca, Paphos).

**Provisional score: ~80/100.** Performance is unscored and its weight is spread over the other categories:
Technical 90 · Content 65 · On-page 80 · Schema 85 · AI readiness 90 · Images 90.

## What is already right
- All 45 sitemap URLs return 200, have one H1, a self-referencing canonical, the right `<html lang>`, and full
  hreflang (en/el/ru + x-default).
- `/audit`, `/thanks` and 404s are `noindex`. Missing slugs return a real 404 status.
- robots.txt allows search and AI crawlers, blocks `/admin` and `/api/`, and points to the sitemap. `llms.txt` exists.
- The home page links to every city, industry and blog page, and the city and industry pages link back to each other.
- Each page has its own OG image. Images have alt text. All JSON-LD parses (ProfessionalService, Article with
  author, BreadcrumbList).
- Pages are statically prerendered, with a server response under 30 ms locally.

## Findings

### Fixed in this session
**Schema Offer `url` was a Dodo product ID, not a URL.** In `src/lib/schema.ts`, the field used `p.checkoutUrl`
directly, so the Start plan emitted `"url":"pdt_0NtwB…"`. That is invalid structured data, and the ID also appears
in the public page source. The field now always uses the page's `#pricing` anchor. Verified after a local container
rebuild. Not deployed.

### High
**H1. City and industry pages are ~75% the same text as each other** (word-sequence similarity 0.72–0.77 between
siblings, ~300 words each). Only the intro paragraph, the search examples and the list of neighbourhoods change.
There are 27 URLs in total, which is under the 30-page warning line, but each page is only ~25% unique against the
60% target. Google may treat them as doorway pages and rank one, or none, of them.
*Fix:* give each page real local substance. Examples: what you've seen in that city's Maps results, which
categories are crowded there, a short example of a profile you improved, and local language mix (e.g. Russian
searches in Limassol, Greek in Nicosia). Aim for 500+ words, mostly unique.
*How we'd know it failed:* in Search Console, the city pages show "Duplicate, Google chose different canonical"
or "Crawled – currently not indexed".

### Medium
**M1. Titles and descriptions are too long.** 33 of 45 meta descriptions are over 160 characters, and 22 titles are
over 60. Most of the title overage is the ` · RankingLocal` suffix (15 chars) plus Greek, which runs longer. Google
will cut these off in results.
*Fix:* drop the brand suffix when a title is over ~55 characters, and cap descriptions at ~150.

**M2. City and industry pages have only BreadcrumbList schema.**
*Fix:* add a `Service` block (`serviceType`, `areaServed`: the city, `provider`: `{"@id": "…/#business"}`) so
each page is tied to the business entity.

**M3. The business entity has no `sameAs`.** For a company that sells Google Maps visibility, its own Google
Business Profile and social profiles are the strongest proof, and AI assistants use them to confirm who you are.
*Fix:* add `sameAs` with the GBP URL and any Instagram, Facebook or LinkedIn pages. **TO CONFIRM:** whether
RankingLocal has its own GBP listing yet.

**M4. The frontend sends no security headers** (no HSTS, CSP, X-Content-Type-Options or Referrer-Policy; the
backend does send them). Check production first, because Railway may add some of them.
*Fix:* add a `headers()` block in `next.config`.

### Low
- **L1.** `/privacy` and `/terms` have no `og:image`, so shared links show no preview.
- **L2.** The 404 page is the default Next.js one: unbranded, English-only, and with no link back to the site.
- **L3.** The blog has 2 posts of ~500 words each. That's a good start, but too little to build topical
  authority (see the action plan).

### Info
- The home page has `FAQPage` schema. Google stopped showing FAQ rich results for all sites on 7 May 2026, so
  it brings no benefit in search results. It does no harm either: no action needed.
