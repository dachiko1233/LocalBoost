# Action plan: rankinglocal.co (from the 2026-12-13 audit)

All code changes are local edits. You deploy them yourself.

## Quick wins (days 1–7)

| # | Task | Priority | Surface | Effort | Unblocks / depends on | Verify / falsify | Leading indicator |
|---|---|---|---|---|---|---|---|
| 1 | Trim fonts in `layout.tsx` (`fixes/06` §A) | High | Codebase | Low | Unblocks the CWV gains | 6 or fewer `as="font"` tags in the HTML; median of 3 mobile Lighthouse runs is 85+. It failed if the Greek or Russian pages fall back to a system font. | Mobile Lighthouse score |
| 2 | Make `/` a 308, and add HSTS and security headers (`fixes/06` §B–C) | Medium | Codebase | Low | None | `curl -sI https://rankinglocal.co/` shows 308 and `strict-transport-security` | transport_check passes |
| 3 | Shorten meta descriptions (`fixes/04` CSV); get the EL/RU rows reviewed by a native speaker | Medium | Codebase | Low | None | Every description is 160 characters or less when re-crawled | Search Console CTR, once connected |
| 4 | Point the Article publisher at `#business` by @id; add Service JSON-LD to city and industry pages | Medium | Codebase | Low | Needs `sameAs` (#6) to be complete | Rich Results Test or validator.schema.org shows no conflicting types | Rich Results report |
| 5 | Add a main call-to-action near the top of city and industry pages; shorten the hero H1 so the buttons fit on a 1366×768 screen; move the floating chat button off the hero text on mobile | Medium | Codebase | Low | None | Screenshots at 1366×768 and 375×812 | Clicks on the audit form and WhatsApp |
| 6 | Connect Google Search Console and Bing Webmaster Tools; submit the sitemap | Medium | Off-site accounts | Low | Unblocks measured keyword and link data | Sitemap status is "Success" | Indexed page count |

## Strategic investments (weeks 2–8)

| # | Task | Priority | Surface | Effort | Unblocks / depends on | Verify / falsify | Leading indicator |
|---|---|---|---|---|---|---|---|
| 7 | Create or verify a Google Business Profile: service-area business, address hidden, 4 service areas, same name and phone as the site | High | Off-site accounts | Medium | Unblocks `sameAs`, reviews and grounding | The profile is live and linked from the footer and schema | Profile views and calls |
| 8 | LinkedIn (founder and company) plus Cyprus directories (Yellow Pages Cyprus, Chamber of Commerce, Bing Places, Apple Business Connect), with identical details | High | Off-site accounts | Medium | Depends on #7 for the canonical details | Profiles indexed; 1 or more grounding queries returns the brand | Brand-query results |
| 9 | Write the founder About page (bio, experience) and add the Person schema `sameAs` | High | Codebase | Medium | Depends on #8 for profile URLs | `/en/about` returns 200 with Person schema | Brand queries; E-E-A-T |
| 10 | First real case study, with permission, plus genuine client reviews on the Google profile | High | Off-site and codebase | Medium | Depends on #7 | Case study live; 3 or more real reviews | Review count; conversion rate |
| 11 | Expand the 27 city and industry pages to 500+ unique words each (local specifics, a city FAQ, one real image). Add no new cities until this is done. | High | Codebase | High | Unblocks rankings for city and industry searches | Trigram overlap below 0.35 between pages; pages indexed | Search Console impressions per city page |
| 12 | Pillar guide "Google Maps and AI search in Cyprus", plus a pricing explainer (€39–149/mo vs €400–1,200/mo agency retainers) | Medium | Codebase | High | Depends on #11 for internal links | Indexed; linked from the city and industry pages | Impressions on "SEO cost Cyprus" |
| 13 | Native Greek and Russian copy for the home, city and industry pages | Medium | Codebase | High | None | Native review completed | Impressions on the /el and /ru pages |

## 30-day recheck: 2027-01-12

1. Re-run the 5 grounding queries:
   - "RankingLocal Cyprus local SEO"
   - "Dachi Maisashvili RankingLocal"
   - "Google Maps optimization for restaurants in Limassol"
   - "local SEO agency Cyprus Google Business Profile small business"
   - "how to get my business recommended by ChatGPT in Cyprus"

   Success means the brand appears for 2 or more of them.
2. Run the Rich Results Test on `/en`, one blog post and one city page. Success is 0 errors and Service detected.
3. Run `transport_check.py` and `curl -sI https://rankinglocal.co/`. Success is a 308 and HSTS present.
4. Count font preloads and run mobile Lighthouse (median of 3). Success is 6 or fewer preloads and a score of 85+.
5. Check Search Console: success is all 45 sitemap URLs indexed and the first impressions for city queries.
6. Re-run `/seo audit https://rankinglocal.co`. Target health score: 80+.
