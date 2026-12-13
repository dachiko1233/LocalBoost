# Performance findings v2 - rankinglocal.co (2026-12-13)

Tooling: local Lighthouse 13.8.0 (guarded wrapper, performance category; prints scores only, no per-metric values) and curl. No Google API key, so NO CrUX field data. LCP, INP and CLS are unmeasured and not estimated. No browser-sandbox warning appeared on stderr.

## Method
Three Lighthouse runs per page and form factor, medians reported. TTFB is the median of 5 curl requests.

## Before / after (v1 -> v2)
| Metric | v1 | v2 median (runs) |
|---|---|---|
| /en mobile | 68 / 79 | 90 (89, 98, 90; a 4th warm-up run gave 99) |
| /en desktop | 89 | 99 (99, 99, 100) |
| /en/cities/limassol mobile | 89 | 96 (96, 96, 99) |
| /en/cities/limassol desktop | 83 | 100 (100, 100, 100) |
| Font preloads on /en | 24-25 | 5 |
| /en TTFB | 0.58s | 0.55s (0.35, 0.37, 0.55, 0.86, 3.30) |
| /en/cities/limassol TTFB | 0.81-2.64s | 0.38s (0.31-0.51) |
| /en HTML size | ~178KB | ~173KB, still no brotli |

## CWV status
LCP, INP, CLS: unmeasured (no field data, no per-metric lab output).

## Findings
1. Font fix confirmed (resolved). 5 font preloads and every Lighthouse score is up. Desktop is near 100.
2. /en mobile still varies (89-98) (Low-Medium). Treat it as roughly 90 and confirm with PSI/CrUX.
3. TTFB spikes (Medium). One /en request took 3.30s and another 0.86s, which looks like a cache miss or cold path. Medians are good (under 0.8s), but the tail hurts the 75th percentile. Keep the edge cache warm and use a CDN.
4. No brotli on HTML (Low). A request with `Accept-Encoding: br` still returns uncompressed HTML (172,873 bytes). Enable br or gzip at the edge.
5. Heavy HTML/RSC payload and 48 script tags on /en (Low-Medium, unchanged). This is the likely cause of the remaining mobile variance.
6. Carried over: check that the below-the-fold photo `/dachi.jpg` is not the LCP element, and trim `quality`.

## Priority
1. Fix the TTFB tail (cache warm-up, CDN).
2. Enable HTML compression.
3. Reduce RSC/JS payload on /en.
4. Add a Google API key for field data.

Score: 88/100 (v1: 72). Confidence is medium and lab-only.
