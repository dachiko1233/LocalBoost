# Agent readiness: rankinglocal.co (2026-12-13)
- Lighthouse Agentic Browsing: unavailable (PSI HTTP 429 quota, mobile and desktop). Needs a Google API key.
- Agent-UX heuristic (/en/audit): 100, complete. 28 interactive nodes, 0 unnamed. 2 inputs without aria (minor). Rendered without Chromium sandbox (Ubuntu userns restriction).
- Server rendering: pass (1096 words without JS). robots.txt: pass, 11 AI agent groups, all Allow, /admin and /api/ disallowed.
- llms.txt: pass (200, 3098 bytes); info-only format notes (list items without links); no llms-full.txt.
## Access policy
- Training (GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, CCBot): allowed
- Search (OAI-SearchBot, Claude-SearchBot, PerplexityBot): allowed
- User-triggered (ChatGPT-User, Claude-User, Perplexity-User): allowed
## Findings
- P1 info: no Content-Signal (draft, checked 2026-09-23). Fix: /fixes/03-robots-content-signal.txt. Note training is currently allowed; choose ai-train deliberately.
- P1 info: no Markdown delivery (opportunity).
- P2 info: no WebMCP on the audit form (draft; opportunity). P3: form annotations not present.
- N/A: ai-catalog, api-catalog, OAuth, agent-card, UCP.
