# Action plan: RankingLocal

## Quick wins (an hour or two each)
| # | Action | Effort | Unblocks / depends on | How to verify | Signal to watch |
|---|--------|--------|-----------------------|---------------|-----------------|
| 1 | ✅ Offer `url` → `#pricing` (done locally; deploy it) | done | — | Rich Results Test on `/en`: no invalid URL warnings | — |
| 2 | Shorten titles (drop the brand suffix when over 55 chars) and descriptions (≤150) | 1 h | — | Re-crawl: 0 titles > 60 | CTR per page in Search Console |
| 3 | Add `Service` JSON-LD to city and industry pages | 1 h | needs #4's `@id`, already there | Rich Results Test validates | — |
| 4 | Add `sameAs` (GBP + socials) to ProfessionalService | 15 min | depends on having a GBP listing | View source shows `sameAs` | Brand query shows a knowledge panel |
| 5 | `og:image` on privacy/terms; branded, localized 404 | 1 h | — | Share preview; 404 has nav | — |
| 6 | Security headers in `next.config` (check prod first) | 30 min | — | `curl -I` shows HSTS and CSP | — |

## Strategic investments
| # | Action | Effort | Unblocks / depends on | How we'd know it failed | Signal to watch |
|---|--------|--------|-----------------------|-------------------------|-----------------|
| 7 | Rewrite the 4 city and 5 industry pages to be ≥60% unique (local evidence, examples) | 1–2 days | biggest ranking lever; unblocks adding more cities later | Search Console: "Duplicate, Google chose different canonical" | Impressions for "[service] [city]" queries |
| 8 | Publish 1–2 posts a month on questions owners actually ask (reviews, Maps ranking, AI answers) in all 3 languages | ongoing | feeds links into #7 | No impressions on new posts after 6 weeks | Indexed pages; non-brand impressions |
| 9 | Create and verify RankingLocal's own Google Business Profile | 1 h + verification | unblocks #4 | — | Map-pack presence for "local SEO Limassol" |

## 30-day recheck
Once production is live, run `/seo audit` against the real domain after `/seo setup` succeeds. That adds Core
Web Vitals, screenshots, backlinks and keyword data that localhost can't provide.
