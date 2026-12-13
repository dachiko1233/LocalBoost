# Agent readiness v2 - rankinglocal.co (2026-12-13)

Lighthouse Agentic Browsing: unavailable. PSI returned HTTP 429 (daily quota) on mobile and desktop. Configure a Google API key and retry.
Agent-UX heuristic (separate from Lighthouse): 100/100, complete, for /en, /en/cities/limassol, /en/audit (0 unnamed interactive nodes, 0 inputs without label).
Sandbox note: Chromium rendered without its sandbox (Ubuntu blocks unprivileged user namespaces).

## Findings
- P0/P1: none. Server-rendered (1096 words without JS), robots.txt 200 with 11 named AI groups, no search crawler blocked, llms.txt valid (200, 3067 bytes), real 404s.
- CTA check: city pages (limassol, nicosia) link to the audit with visible text "Free online check"; the /en/audit form has labels linked to inputs (audit-q, audit-city), autocomplete attributes, and a submit button named "Check now". All remain well-labelled.
- P1 info: no Content-Signal line in robots.txt (draft/preference; checked 2026-09-23). Optional.
- P2 opportunity: no WebMCP (draft proposal), form unannotated; no .well-known api-catalog/oauth docs (not needed for a brochure site).
- P3 opportunity: no Markdown delivery, no ard/ai-catalog, agent-card (proposals).

## Access policy
- Training (GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, CCBot): named groups present, none blocked at root.
- Search (OAI-SearchBot, Claude-SearchBot, PerplexityBot): allowed.
- User-triggered (ChatGPT-User, Claude-User, Perplexity-User): not blocked; vendors vary in honouring robots.txt.
Standards facts checked 2026-09-23 (WebMCP, Content-Signal, ai-catalog, Web Bot Auth are drafts/proposals).
