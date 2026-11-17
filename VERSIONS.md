# Versions

Checked on **2026-11-17** against the npm registry, the Go module proxy, Docker Hub, gcr.io, go.dev and nodejs.org.
Only stable releases are used. Every version is pinned exactly.

## Runtimes and images

| Item | Version | Where pinned |
|---|---|---|
| Go | 1.27.4 | `backend/go.mod` (`go 1.27.4`), `golang:1.27.4-alpine3.24` |
| Node.js (LTS "Lithium") | 26.13.1 | `node:26.13.1-alpine3.24` |
| npm | 11.19.1 (latest stable) | `frontend/package.json` `packageManager` |
| PostgreSQL | 18.7 | `postgres:18.7-alpine3.24` |
| Mailpit | 1.34.0 | `axllent/mailpit:v1.34.0` |
| Distroless runtime | static-debian13:nonroot | pinned by digest `sha256:aafe9936…3931` |
| golangci-lint | 2.15.0 | `golangci/golangci-lint:v2.15.0-alpine` (run via Docker) |
| sqlc | 1.31.1 | `sqlc/sqlc:1.31.1` (run via Docker, avoids cgo on host) |

## Backend (Go modules)

| Module | Version |
|---|---|
| github.com/gin-gonic/gin | v1.12.0 |
| github.com/jackc/pgx/v5 | v5.13.0 |
| github.com/pressly/goose/v3 | v3.30.1 (library + `go tool goose`) |
| github.com/air-verse/air | v1.67.4 (`go tool air`) |
| github.com/resend/resend-go/v4 | v4.12.1 (added in Phase 1) |
| golang.org/x/crypto | v0.59.0 (argon2id) |
| golang.org/x/time | v0.16.0 (rate limiting, Phase 1) |

## Frontend (npm)

| Package | Version |
|---|---|
| next | 16.4.6 |
| react / react-dom | 19.3.1 |
| typescript | **6.0.3** (see note) |
| tailwindcss / @tailwindcss/postcss | 4.3.5 |
| eslint | 10.15.0 |
| eslint-config-next | 16.4.6 |
| prettier | 3.10.1 |
| @types/node | 26.6.6 |
| @types/react / @types/react-dom | 19.3.0 |
| next-intl | 4.15.1 (Phase 2) |
| react-hook-form | 7.92.0 (Phase 2) |
| zod | 4.6.7 (Phase 2) |
| lucide-react | 1.74.0 (Phase 2) |
| shadcn (CLI) | 4.23.0 (Phase 2) |
| vitest | 5.1.0 (Phase 5) |
| @testing-library/react | 16.3.3 (Phase 5) |

### Note: TypeScript 6.0.3 instead of 7.0.2

TypeScript 7.0.2 is the latest stable release, but `eslint-config-next` depends on `typescript-eslint` 8.x,
which supports only `typescript >=4.8.4 <6.1.0`. The owner chose TypeScript 6.0.3 (latest supported by the lint
toolchain) on 2026-11-17. Upgrade once typescript-eslint supports TypeScript 7.
