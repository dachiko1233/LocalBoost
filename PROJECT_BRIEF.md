# Project Brief: RankingLocal — Local Visibility Platform (MVP)

> This document is the build brief for an AI coding assistant (Claude Code).
> Read it fully before writing any code. Work in the phases described in section 15 and **stop for review after each phase**.
> Version 2. Changes from v1: npm instead of pnpm, Resend for email, final landing-page design, rebalanced audit scoring, `business_name` no longer stored on audits.

---

## 1. What we are building

A web platform for a small digital-marketing service that helps **local businesses in any country** (originally Cyprus only) (cafés, restaurants, barbershops, salons, clinics, shops) get found online through:

1. **Google Maps / Google Business Profile**: complete profile, photos, weekly posts (Updates), Q&A, services and prices, booking button
2. **Google reviews**: more genuine reviews, a reply to every review
3. **AI search visibility**: being recommended by ChatGPT, Claude, Gemini and Google AI answers

The platform has two parts:

- **Part 1: Public marketing website + free audit tool (THIS MVP).** Attracts business owners and turns them into leads.
- **Part 2: Client dashboard (LATER, do not build yet).** See section 14.

Product name: **`RankingLocal`**. Keep it in one config constant so it can be renamed easily.

---

## 2. Version policy (IMPORTANT)

**Use the latest stable version of every language, framework, library, tool and Docker image. No deprecated or legacy versions or APIs.**

- Before scaffolding, **check the current latest stable release** of each item (npm registry, Go proxy, Docker Hub, official sites). Do not rely on memory.
- Minimum versions known at the time of writing. Use these or anything newer that is stable:
  - Go **1.26+**
  - Gin: latest
  - Next.js **16+** (App Router only, no Pages Router)
  - React **19+**
  - TypeScript: latest stable, `strict: true`
  - Tailwind CSS **4.3+** (CSS-first config with `@import "tailwindcss"` and `@theme`, **no** `tailwind.config.js` unless strictly required)
  - PostgreSQL **18+**
  - Node.js: current **LTS**
  - npm: the version bundled with Node LTS (or latest stable npm)
- Stable releases only (no beta, RC or canary).
- Pin exact versions in `go.mod`, `package.json` (+ `package-lock.json`) and Docker image tags (e.g. `postgres:18.x-alpine`, never `latest`).
- Modern idioms: Server Components and Server Actions where sensible, async `params`, Go generics where they help, `log/slog`, `context` everywhere.
- Add `VERSIONS.md` listing the exact versions chosen and the date they were checked.

---

## 3. Tech stack

### Frontend (`/frontend`)
- **Next.js** (App Router) + **TypeScript** (strict) + **Tailwind CSS v4**
- UI components: **shadcn/ui** (latest, Tailwind v4 compatible) + **lucide-react** icons
- Forms and validation: **react-hook-form** + **zod**
- i18n: **next-intl** with locales **`en` (default), `el` (Greek), `ru` (Russian)**. All UI strings in message files, none hard-coded.
- Font: **Commissioner** via `next/font/google` (supports Latin, Greek and Cyrillic), weights 400–800
- Linting and formatting: ESLint (flat config) + Prettier
- Package manager: **npm** (use `npm ci` in Docker and CI; commit `package-lock.json`). Do **not** use pnpm or yarn.

### Backend (`/backend`)
- **Go** + **Gin**
- DB driver: **pgx v5** (`pgxpool`)
- Queries: **sqlc** (type-safe generated code from SQL). No ORM.
- Migrations: **goose** (SQL migrations in `/backend/migrations`)
- Email: **Resend** via the official Go SDK (`github.com/resend/resend-go`, latest major version) behind a `Mailer` interface (see 5.4)
- Config: environment variables loaded once into a typed config struct, validated at startup
- Logging: **`log/slog`** (JSON in production, text in dev)
- Validation: Gin binding tags + explicit checks
- HTTP client for Google APIs: standard `net/http` with timeouts and context

### Infrastructure
- **Docker** + **Docker Compose** (services: `frontend`, `backend`, `db`, `mailpit`)
- Multi-stage Dockerfiles, small final images (distroless or alpine), run as non-root
- **Makefile** at repo root for all common tasks
- **PostgreSQL** in Docker for local dev
- **Mailpit** in Docker for local email testing

---

## 4. Repository structure

```
/
├── PROJECT_BRIEF.md
├── VERSIONS.md
├── README.md
├── Makefile
├── docker-compose.yml
├── .env.example
├── frontend/
│   ├── Dockerfile
│   ├── package.json
│   ├── package-lock.json
│   ├── src/
│   │   ├── app/[locale]/...        # pages
│   │   ├── components/             # ui/ (shadcn) + sections/ (landing sections)
│   │   ├── lib/                    # api client, utils, config (site.ts, pricing.ts)
│   │   └── messages/{en,el,ru}.json
│   └── ...
└── backend/
    ├── Dockerfile
    ├── cmd/api/main.go
    ├── internal/
    │   ├── config/
    │   ├── http/          # router, handlers, middleware
    │   ├── audit/         # audit scoring logic (pure, unit-tested)
    │   ├── google/        # Google Places API client (interface + impl)
    │   ├── leads/
    │   ├── mail/          # Mailer interface, resend + smtp implementations, templates
    │   ├── db/            # sqlc generated code
    │   └── ...
    ├── migrations/
    ├── queries/           # .sql files for sqlc
    └── sqlc.yaml
```

---

## 5. MVP features (Part 1)

### 5.1 Public pages (all localized: en / el / ru)
1. **Home (landing page)**: built exactly to the design spec in section 6.
2. **Free Audit tool** (core feature, see 5.2)
3. **Services**: Google Business Profile, Reviews, AI visibility. Websites / social media / chatbots listed as "coming soon".
4. **Pricing**: 3 packages (content in `lib/pricing.ts` so it is easy to edit; amounts are placeholders, see 6.3).
5. **Results / Case studies**: empty state ("Coming soon"). **Never fabricate testimonials or results.**
6. **Contact**: form (name, business name, email, phone, message, preferred language) + WhatsApp click-to-chat.
7. **Privacy Policy** and **Terms** (placeholder text, clearly marked "to be reviewed by a lawyer"). EU site, GDPR applies. Privacy Policy must list sub-processors: Google (Places API), Resend (email), hosting provider.
8. Cookie notice (only essential cookies by default; no tracking scripts in MVP).

Design: see section 6. Mobile-first, fast (Lighthouse 90+ in all categories), accessible (WCAG 2.1 AA), light theme (dark mode optional, later). SEO: metadata per page and locale, `sitemap.xml`, `robots.txt`, hreflang, Open Graph images, **JSON-LD** (`Organization` / `ProfessionalService`).

### 5.2 Free Audit tool

**User flow**
1. User enters **business name + city** (or pastes a Google Maps link).
2. Backend searches Google Places and returns up to 5 candidates; user picks theirs.
3. Backend fetches place details, computes a **score 0–100** plus issues and recommendations.
4. Frontend shows: big score gauge, short summary, checklist of passed / failed / "could not check" items, and a comparison with **up to 3 nearby competitors** in the same primary category (rating, review count, photo count, score).
5. To get the **full report**, the user submits name + business name (pre-filled with the place's display name, editable) + email (+ optional phone) with an explicit consent checkbox. This creates a **lead**.
6. Rate-limit per IP to protect the Google API budget.

**Data source:** **Google Places API (New)**: Text Search + Place Details (+ Nearby Search for competitors), always with **field masks** requesting only needed fields. Relevant fields: `displayName`, `formattedAddress`, `location`, `types`, `primaryType`, `rating`, `userRatingCount`, `photos`, `regularOpeningHours`, `websiteUri`, `nationalPhoneNumber`, `editorialSummary`, `businessStatus`, `googleMapsUri`.

**Known API limitations (design around them):**
- Places API returns **at most 10 photos**, so "10+" in scoring means "10 returned".
- Places API **does not return owner replies to reviews**, so reply-rate is **not** scored in the MVP (it moves to Part 2 via the Business Profile API).
- `rating`, `userRatingCount` and similar fields are in a higher-priced SKU tier. One audit ≈ 1 search + 1 details + 1 nearby search + up to 3 competitor details. Keep calls minimal, reuse competitor data from the Nearby Search response where the field mask allows, and document expected cost per audit in the README. Recommend setting a budget alert and daily quota in Google Cloud.

**Respect Google Maps Platform Terms:** do not permanently store Places content. Store only `place_id`, the computed score, issue codes and timestamp. Re-fetch details when needed. Cache API responses **in memory** for at most 15 minutes. Show required Google attribution wherever Places data is displayed.

**Scoring** (in `internal/audit` as pure, table-driven-tested functions; weights in one config struct):

| Check | Points |
|---|---|
| Business status is OPERATIONAL | 5 |
| Has phone number | 5 |
| Has website | 10 |
| Has opening hours | 10 |
| Has description / editorial summary | 10 |
| Photo count (0 → 0, 1–4 → 5, 5–9 → 10, 10 → 15) | 15 |
| Rating (≥4.5 → 15, ≥4.0 → 10, ≥3.5 → 5, else 0) | 15 |
| Review count (≥100 → 20, ≥50 → 15, ≥20 → 10, ≥5 → 5, else 0) | 20 |
| Review count ≥ competitor average | 10 |
| **Total** | **100** |

Each failed check yields an **issue code** (`NOT_OPERATIONAL`, `NO_PHONE`, `NO_WEBSITE`, `NO_HOURS`, `NO_DESCRIPTION`, `FEW_PHOTOS`, `LOW_RATING`, `LOW_REVIEW_COUNT`, `BEHIND_COMPETITORS`) mapped to a localized recommendation on the frontend. If a field is unavailable (or there are no competitors), don't penalize: mark it "could not check" and rescale the score to 100.

### 5.3 Leads and simple admin
- Leads stored in Postgres (from audit unlock + contact form).
- Email notification to the site owner on every new lead, plus a short localized confirmation email to the lead (see 5.4).
- **Minimal admin area** (`/admin`, single admin login from env, argon2id-hashed password, secure HTTP-only session cookie): list leads, view audit result, change status (`new`, `contacted`, `client`, `lost`), add notes, export CSV, **delete a lead** (GDPR).

### 5.4 Email (Resend)
- `internal/mail` defines a `Mailer` interface: `Send(ctx, Message) error`.
- Implementations:
  - `resend`: official Resend Go SDK, used in production (`EMAIL_PROVIDER=resend`).
  - `smtp`: plain SMTP, used in local dev with Mailpit (`EMAIL_PROVIDER=smtp`).
  - `log`: writes the email to the log (useful in tests).
- Select the implementation at startup from config. Handlers depend only on the interface.
- Templates: `html/template` + plain-text alternative, localized (en/el/ru). Emails:
  1. `new_lead_owner`: to `NOTIFY_EMAIL`. Lead details, source, score, link to admin.
  2. `lead_confirmation`: to the lead. "Thanks, we received your request, we'll contact you within 1 working day." For audit leads, include the full list of recommendations.
- Sending must not block the HTTP response: send in a goroutine with its own timeout context, log failures, never lose the lead (the DB insert happens first).
- README: how to create a Resend account, verify the sending domain (SPF/DKIM DNS records) and get the API key.

---

## 6. Landing page design spec (approved)

A design mockup was approved by the owner (direction "B — warm Mediterranean"). Build to this spec.

### 6.1 Design tokens (put in `@theme` in `globals.css`)

| Token | Value | Use |
|---|---|---|
| `--color-sand` | `#F7F1E8` | page background |
| `--color-sand-2` | `#EFE5D5` | subtle fills, language switch |
| `--color-surface` | `#FFFDF9` | cards, alternating sections |
| `--color-line` | `#E6DCCB` | borders, dividers |
| `--color-line-strong` | `#D9CCB6` | outline buttons |
| `--color-ink` | `#1E2A33` | headings, main text, dark sections |
| `--color-ink-deep` | `#141D23` | footer |
| `--color-body` | `#4A5560` | paragraph text |
| `--color-muted` | `#5B6670` | small / secondary text |
| `--color-sea` | `#1D5C7A` | primary brand color, links, "How it works" section bg |
| `--color-sea-tint` | `#E3EEF2` | badges, icon backgrounds |
| `--color-terracotta` | `#B04A24` | accent: main CTAs, highlights |
| `--color-terracotta-tint` | `#F6E2D8` | accent backgrounds |
| `--color-terracotta-light` | `#F2B79C` | accent text on dark backgrounds |
| `--color-whatsapp` | `#1E8A4C` | WhatsApp button, success checks |
| `--color-star` | `#E3A008` | rating stars |

All text/background pairs above meet WCAG AA (verify any new pair: ≥4.5:1 for normal text).

- Font: Commissioner. Headings 800 weight, tight letter-spacing (-0.02 to -0.03em). Body 400–500, line-height ~1.55.
- H1 `clamp(40px, 5.4vw, 68px)`, H2 `clamp(30px, 3.6vw, 44px)`.
- Radius: cards 24px, small cards 16–18px, buttons and badges fully rounded (pill).
- Max content width 1200px, side padding 24px, section vertical padding ~96px desktop.
- Icons: lucide-react, stroke style. No emoji.
- Touch targets ≥ 44px. No gradient washes.

### 6.2 Sections, top to bottom
1. **Header**: logo (map-pin icon in a sea-colored rounded square + "RankingLocal"), nav (Services, How it works, Pricing, FAQ), language switch pill (EN / ΕΛ / РУ), terracotta CTA "Free check". Mobile: collapsible menu.
2. **Hero**: badge "For cafés, restaurants, salons, clinics and shops in Cyprus"; H1 "Get found on Google Maps **and in AI search.**" (second part in terracotta); subtext about locals and tourists searching "best coffee near me" or asking ChatGPT; buttons **Free visibility check** (terracotta, primary) and **Chat on WhatsApp** (outline); microcopy "Free · takes 30 seconds · no sign-up needed". Right side: phone illustration (pure HTML/CSS, generic map + listing card for a fictional "Kafé Thalassa", clearly labeled "Example listing") and a small floating card with an AI-answer snippet. Do not copy Google's UI exactly; keep it generic.
3. **Problem**: "A tourist in Limassol searches 'best coffee near me'. Who shows up first — you, or the place next door?" + short paragraph + 4 pain points with ✕ icons (no hours / wrong phone, old blurry photos, unanswered reviews, never recommended by AI).
4. **Services**: 3 cards (Google Maps profile, Genuine reviews, AI search visibility) + "Coming soon: websites, social media and chatbots."
5. **How it works**: sea-blue section, 3 numbered steps (Free check → A clear plan → More customers).
6. **Before / After**: two cards with an example score (38 vs 86) and checklists, labeled **"Illustrative example — not a real client."**
7. **Pricing**: 3 packages (6.3), middle one dark (ink) and marked "Most popular".
8. **About**: owner photo placeholder + "Hi, I'm [Your name]" + short bio placeholder + "You talk to one person, not a call centre — in English, Greek or Russian."
9. **FAQ**: accessible accordion (`<details>`/`<summary>` or shadcn Accordion): How quickly will I see results? / Do I have to give you my password? (No, add us as a manager) / Do you write fake reviews? (Never) / Is there a long contract? (No).
10. **Final CTA**: dark section, "How visible is your business? Find out in 30 seconds." with an inline form (business name + city + "Check now") that starts the audit flow, plus a WhatsApp link.
11. **Footer**: brand line, Privacy Policy, Terms, Contact, ©.
12. **Floating WhatsApp button**: fixed bottom-right on all public pages, green, `aria-label="Chat on WhatsApp"`.

### 6.3 Pricing packages (`lib/pricing.ts`, amounts are placeholders)
- **Start** (one-time, `€[PRICE]`): full profile audit; hours, contacts, categories fixed; description in 3 languages; review link + QR code for the counter.
- **Grow** (monthly, `€[PRICE]`/month, "Most popular"): everything in Start; reply to every review; weekly posts and photo updates; monthly report.
- **Lead** (monthly, `€[PRICE]`/month): everything in Grow; AI search visibility work; competitor tracking; monthly call.
- Footnote: "No long contracts. Cancel any time."

### 6.4 WhatsApp
- Link format `https://wa.me/<number>?text=<prefilled message>`, number from `NEXT_PUBLIC_WHATSAPP_NUMBER`.
- Prefilled message is localized, e.g. EN: "Hi! I'd like a free check of my Google profile."
- If the env var is empty, hide all WhatsApp buttons (don't render broken links).

---

## 7. Backend API (v1)

Base path: `/api/v1`. JSON only. Consistent error format:
```json
{ "error": { "code": "VALIDATION_ERROR", "message": "...", "details": {} } }
```

| Method | Path | Description |
|---|---|---|
| GET | `/health` | Liveness (also checks DB) |
| GET | `/audit/search?q=&city=` | Search candidate places |
| POST | `/audit` | Body `{ placeId, locale }` → score, checks, issues, competitors |
| POST | `/audit/{auditId}/unlock` | Body `{ name, businessName, email, phone?, consent, locale }` → creates lead, sends emails, returns full report |
| POST | `/contact` | Contact form → creates lead, sends emails |
| POST | `/admin/login` | Admin login |
| POST | `/admin/logout` | Admin logout |
| GET | `/admin/leads` | List with pagination, filter by status |
| GET | `/admin/leads/{id}` | Lead detail with audit |
| PATCH | `/admin/leads/{id}` | Update status / notes |
| DELETE | `/admin/leads/{id}` | Delete lead (GDPR) |
| GET | `/admin/leads/export.csv` | CSV export |

Middleware: request ID, structured request logging, panic recovery, CORS (frontend origin only), security headers, per-IP rate limiting on public endpoints, request body size limit, timeouts. Graceful shutdown.

---

## 8. Database schema (initial)

```sql
-- audits  (no Places content stored: only place_id, score, issue codes)
id            uuid primary key default uuidv7()   -- PostgreSQL 18+
place_id      text not null
score         smallint not null
issues        text[] not null                     -- issue codes only
locale        text not null
ip_hash       text                                -- salted hash, never raw IP
created_at    timestamptz not null default now()

-- leads
id            uuid primary key default uuidv7()
source        text not null                       -- 'audit' | 'contact' (check constraint)
audit_id      uuid references audits(id) on delete set null
name          text not null
business_name text                                -- entered/confirmed by the user in the form
email         text not null
phone         text
message       text
locale        text not null
consent       boolean not null
consent_at    timestamptz not null
status        text not null default 'new'         -- check: new | contacted | client | lost
notes         text
created_at    timestamptz not null default now()
updated_at    timestamptz not null default now()

-- admin_sessions
id            text primary key                    -- hash of random session token
expires_at    timestamptz not null
created_at    timestamptz not null default now()
```
Indexes: `leads(status, created_at desc)`, `audits(created_at)`.

---

## 9. Environment variables (`.env.example`)

```
# general
APP_ENV=development
APP_NAME=RankingLocal
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:8080

# backend
PORT=8080
DATABASE_URL=postgres://localboost:localboost@db:5432/localboost?sslmode=disable
GOOGLE_PLACES_API_KEY=
ADMIN_EMAIL=
ADMIN_PASSWORD_HASH=
SESSION_SECRET=
IP_HASH_SALT=
RATE_LIMIT_AUDIT_PER_HOUR=10

# email
EMAIL_PROVIDER=smtp            # smtp (dev, Mailpit) | resend (production) | log
EMAIL_FROM="RankingLocal <hello@example.com>"
NOTIFY_EMAIL=
RESEND_API_KEY=
SMTP_HOST=mailpit
SMTP_PORT=1025
SMTP_USER=
SMTP_PASSWORD=

# frontend
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:8080/api/v1
NEXT_PUBLIC_WHATSAPP_NUMBER=   # international format without +, e.g. 35799123456
```
Never commit real secrets. Config validation: when `EMAIL_PROVIDER=resend`, `RESEND_API_KEY` and `EMAIL_FROM` are required. Provide `make hash-password`.

---

## 10. Makefile targets

```
make help            # list targets
make setup           # copy .env.example → .env, install deps (go mod download, npm ci)
make up              # docker compose up -d (frontend, backend, db, mailpit)
make down            # docker compose down
make logs            # tail logs
make dev-backend     # run backend locally with hot reload (air)
make dev-frontend    # run frontend locally (npm run dev)
make migrate-up      # goose up
make migrate-down    # goose down 1
make migrate-new name=xyz
make sqlc            # generate sqlc code
make test            # backend + frontend tests
make lint            # golangci-lint + eslint
make fmt             # gofmt/goimports + prettier
make build           # build production images
make hash-password   # generate argon2id hash for admin password
make psql            # open psql in the db container
```

---

## 11. Compliance and product rules (must be respected in code and copy)

- **No fake reviews**, no review generation, no buying/selling reviews, no fabricated testimonials or results anywhere. Example content (like "Kafé Thalassa" or the before/after scores) must be visibly labeled as illustrative.
- Any future review-request feature must go to **all** customers equally: **no review gating** and **no incentives** for reviews.
- **GDPR:** explicit consent checkbox on every form, store consent timestamp, privacy policy link next to forms, hash IPs, admin can delete a lead's data, list sub-processors (Google, Resend, hosting) in the Privacy Policy.
- Respect **Google Maps Platform Terms** (no permanent storage of Places content, caching limits, attribution).
- No third-party trackers or analytics in the MVP.

---

## 12. Quality requirements

- TypeScript strict, no `any` unless justified. Go code passes `go vet` and `golangci-lint`.
- Unit tests for `internal/audit` (table-driven, including rescaling when fields are missing), handler tests for main endpoints, mocked Google client and mocked `Mailer` so tests never hit real APIs.
- Frontend: smoke tests for audit flow components (Vitest + Testing Library); optional Playwright e2e for the audit happy path.
- Accessible components, semantic HTML, keyboard navigable, visible focus states.
- `README.md`: prerequisites, setup, running locally, env vars, how to get a Google Places API key (+ budget alert), how to set up Resend (domain verification, API key), project structure.

---

## 13. Dependencies

Allowed without asking: everything named in sections 3 and 12, plus `air` (dev hot reload), `golang.org/x/crypto/argon2`, a small rate-limiter (`golang.org/x/time/rate` preferred). **Ask before adding anything else.**

---

## 14. Out of scope for MVP (design for it, don't build it)

Part 2 client dashboard: client accounts; Google Business Profile API via OAuth (reviews sync, reply-rate tracking, AI-drafted replies, weekly Updates/posts, performance insights: calls, direction requests, bookings); review-request links and QR codes; Reserve with Google status check (booking providers like Fresha / Booksy); NAP consistency checks across Apple Maps, Bing Places, Facebook, Tripadvisor; AI-visibility tracking (periodic prompts to AI assistants, log whether the client is mentioned); monthly PDF reports; Stripe subscriptions. Keep backend packages modular so these can be added cleanly.

For context, the service workflow per client (what Part 2 will support): onboarding (manager access, never passwords) → profile fix (categories, services + prices, booking link, hours, 3-language description, attributes, 20–30 photos) → review system (QR card, link in booking confirmations, reply to all reviews) → monthly routine (weekly post, new photos, Q&A, change monitoring) → monthly report.

---

## 15. How to work (instructions for the AI assistant)

Build in phases. **After each phase: stop, summarize what was done, list how to run/verify it, and wait for confirmation.**

1. **Phase 0: Versions and scaffold.** Check latest stable versions, write `VERSIONS.md`, scaffold monorepo, Docker Compose (incl. Mailpit), Makefile, empty Next.js app (npm) and Gin app with `/health`, Postgres + goose migrations working. `make up` must bring everything up.
2. **Phase 1: Backend core.** Config, logging, middleware, DB schema + sqlc, Google Places client (behind an interface), audit scoring with tests, `Mailer` (resend/smtp/log), audit + contact endpoints with emails.
3. **Phase 2: Frontend public site.** Design tokens, layout, i18n (en/el/ru), landing page per section 6, Services, Pricing, Results, Contact, legal pages, WhatsApp buttons, SEO + JSON-LD.
4. **Phase 3: Audit tool UI.** Search → select → score → competitors → unlock form → full report.
5. **Phase 4: Leads and admin.** Admin login, leads list/detail/status/notes/CSV export/delete.
6. **Phase 5: Polish.** Tests, lint, accessibility, Lighthouse pass, README.

General rules:
- Ask before adding any dependency not listed, or if anything in this brief is ambiguous or conflicting.
- Prefer simple, readable code over clever abstractions.
- Keep secrets out of the repo.
- Commit in small, logical steps with clear messages.
