> Carried forward from the v1 audit (2026-12-13, about an hour earlier). Off-site and SERP data; not affected by the deployed code changes.

# GEO findings: rankinglocal.co (2026-12-13)
Heuristic checklist score, not a predicted citation rate.

## Score: 62/100
Citability 14/25 (56%) | Structural readability 15/20 | Multi-modal 6/15 | Authority & brand 8/20 | Technical accessibility 19/20

## AI crawler access (robots.txt)
Allowed (explicit): OAI-SearchBot (ChatGPT Search), Claude-SearchBot (Claude search), PerplexityBot, Perplexity-User, ChatGPT-User, Claude-User. Also allowed: GPTBot (OpenAI training), ClaudeBot (Anthropic training), Google-Extended (Gemini training/grounding only; not Search/AIO), Applebot-Extended (Apple AI training only), CCBot. Googlebot/Bingbot/Applebot fall under `*` (Allow /; only /admin and /api/ blocked). Training allowance is a business choice, not a defect. Sitemap declared. No hidden-text or AI-directed instructions found.

## llms.txt: present, well formed
Clear summary, services, plans, 10 page links, 2 articles, FAQ, language note. Strong. Gaps: no contact/founder line, no link to about/legal, no dates. Note: no Google ranking weight; a low-cost aid only.

## SSR/CSR
Next.js, server-rendered (is_spa false, extracted_text 3.2k chars, 200s on all 48 pages, 307 from / to /en). Good for all crawlers.

## Citability
- Positives: FAQ answers are short, direct and self-contained; honest, non-promissory tone; blog with question-style title, H2s, datePublished 2026-12-11 and author present.
- Weak: homepage extracted text is mostly marketing fragments with no statistics, no sourced facts, no original data. "Before" example is illustrative (labelled). Prices are in schema and llms.txt (good) but plan inclusions are thin.
- Only 2 articles; no named case studies or sourced stats (nothing verifiable to cite).
- Estimated citability: 56/100.

## Authority and entity
- Schema: ProfessionalService with founder Person, areaServed, Offers, FAQPage. MISSING: sameAs (0 occurrences), no social/profile links on homepage, no /en/about page (404). Founder not linked to any profile.
- Phone +35795195018 is in schema; verify it matches Google Business Profile if one exists.

## Search & Entity Grounding Check (WebSearch Proxy)
Point-in-time; results vary by model, session and location. Recheck: 2027-01-12.
| # | query | type | appeared | domain_cited | sources_cited | factual_errors |
|1|RankingLocal Cyprus local SEO|brand|No|No|ranktracker.com, clutch.co, cyprus-mail.com, linkedin|none (no brand data)|
|2|Dachi Maisashvili RankingLocal|brand/founder|No|No|chess.com, soccerway, espn (different people)|none, but name collides with unrelated people|
|3|Google Maps optimization for restaurants in Limassol|use-case|No|No|fiverr, sevenrooms, ranktracker|n/a|
|4|local SEO agency Cyprus Google Business Profile small business|category|No|No|clutch, trustpilot, sortlist, semrush agencies, seranking|n/a|
|5|how to get my business recommended by ChatGPT in Cyprus|use-case|No|No|texta.ai, profiletree, wsiworld|n/a|
Conclusion: zero brand footprint in web search. Competitors (e.g. a Paphos/Larnaca/Nicosia local SEO vendor offering AI-visibility audits) are present. Site is new (blog dated Dec 2026), so expected.

## Off-Site Entity Consistency Matrix
| platform | url | links_to_site | name_match | facts_status | notes |
|Google Business Profile|not found|n/a|n/a|unverified|Create/verify if eligible (service-area business)|
|LinkedIn (founder/company)|not found|n/a|n/a|none|Name collisions likely; use "Dachi Maisashvili" consistently|
|Facebook/Instagram|not found|n/a|n/a|none||
|YouTube|not found|n/a|n/a|none|strongest mention correlate; none present|
|Reddit|not found|n/a|n/a|none||
|GitHub|not checked (no URL declared)|?|?|?||
|Wikidata/Wikipedia|none|n/a|n/a|none|not notability-eligible yet; do not force|
|Cyprus directories (Yellow Pages CY, cyprus.com)|not found|n/a|n/a|none||
fact_contradictions: none detectable (no profiles). Site internal facts are consistent (prices 39/79/149 EUR, 4 cities, en/el/ru) across homepage, schema and llms.txt.

## Platform readiness (qualitative; no paid tool data)
Google AIO: technically ready, thin content/authority. ChatGPT Search / Claude / Perplexity: crawlable, no third-party corroboration so unlikely to be surfaced for brand-neutral queries. Bing Copilot: sitemap present; verify Bing Webmaster/IndexNow.

## Top 5 changes
1. Add sameAs + real profile links in schema (after profiles exist). Codebase, 30 min.
2. Create About/founder page with real bio, location, contact, link to profiles (404 today). Codebase, 2h.
3. Create and consistently fill GBP, LinkedIn, Facebook, YouTube with identical name/description/URL. Off-Site, 3h.
4. Publish 2-3 sourced Cyprus-specific articles/ real (permissioned) case data with figures and dated sources; add "last updated". Codebase, ongoing.
5. Get listed in Cyprus directories and earn 2-3 third-party mentions; add founder/contact + about link to llms.txt. Off-Site + Codebase, 2h.
