# Action plan v2: rankinglocal.co (2026-12-13, after the week-one fixes)

The week-one code fixes from v1 are done and verified live. See FULL-AUDIT-REPORT.md §4. Google Business Profile is deferred, at your choice.

## Quick wins (days 1–7)

| # | Task | Priority | Surface | Effort | Unblocks / depends on | Verify / falsify | Leading indicator |
|---|---|---|---|---|---|---|---|
| 1 | Apply the 6 description rows in `fixes/04`; shorten the Greek blog titles to about 65 characters | Low | Codebase | Low | None | Every description is 160 characters or less and every title 65 or less when re-crawled | Search Console CTR |
| 2 | Add a 512px PNG logo and a WebSite node (`fixes/01`) | Low | Codebase | Low | None | Rich Results Test | None |
| 3 | Translate the `/el/blog` H1 | Low | Codebase | Low | None | View the page | None |
| 4 | Add `Vary: Accept-Language, Cookie` to the root redirect | Low | Codebase | Low | None | `curl -sI https://rankinglocal.co/` shows a `vary` header | None |
| 5 | Connect Google Search Console and Bing Webmaster Tools; submit the sitemap | Medium | Off-site accounts | Low | Unblocks measured keyword and link data | Sitemap status is "Success" | Indexed pages and impressions |

## Strategic investments (weeks 2–8)

| # | Task | Priority | Surface | Effort | Unblocks / depends on | Verify / falsify | Leading indicator |
|---|---|---|---|---|---|---|---|
| 6 | Write the founder About page (bio, experience) | High | Codebase | Medium | Unblocks E-E-A-T and `sameAs` | `/en/about` returns 200 with Person schema | Brand queries |
| 7 | First real case study, with the client's permission | High | Codebase | Medium | None | Case study live and linked from the home and city pages | Conversion rate |
| 8 | LinkedIn and Cyprus directories with identical details; add Google Business Profile when ready; then add `sameAs` | High | Off-site accounts | Medium | Depends on #6 | The brand appears in 1 or more grounding queries | Brand-query results |
| 9 | Expand the 27 city and industry pages to 500+ unique words each. Add no new cities until this is done. | High | Codebase | High | Unblocks city rankings | Trigram overlap below 0.35 between pages | Impressions per city page |
| 10 | Pillar guide on Cyprus Google Maps and AI search, plus a pricing comparison article | Medium | Codebase | High | Depends on #9 | Indexed | Impressions on "SEO cost Cyprus" |
| 11 | Put a CDN in front of Railway, or keep the edge cache warm | Medium | Hosting/DNS | Medium | None | 10 cold requests to /en all come back in under 0.8 s | TTFB |

## 30-day recheck: 2027-01-12

1. Re-run the 5 grounding queries listed in v1. Success means the brand appears for 2 or more.
2. Run the Rich Results Test on `/en`, one post and one city page. Success is 0 errors.
3. Run mobile Lighthouse 3 times on /en. Success is a median of 90 or higher.
4. Check Search Console. Success is all 45 sitemap URLs indexed.
5. Re-run `/seo audit https://rankinglocal.co`. Target health score: 85+.
