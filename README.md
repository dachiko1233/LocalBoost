# RankingLocal

Marketing website + free Google visibility audit for local businesses in any country.
See `PROJECT_BRIEF.md` for the full spec and `VERSIONS.md` for pinned versions.

> Status: **Phase 0 (scaffold)**. Full README (Google Places key, Resend setup, env reference) comes in Phase 5.

## Prerequisites

- Docker + Docker Compose v2
- Go 1.27+ and Node.js 24+ (only for running things on the host; `make up` needs Docker only)

## Quick start

```bash
make setup   # creates .env from .env.example, installs deps
make up      # builds and starts db, mailpit, migrations, backend, frontend
```

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend health | http://localhost:8080/api/v1/health |
| Mailpit (dev inbox) | http://localhost:8025 |
| PostgreSQL | `localhost:5433` (user/password/db: `localboost`) |

`make help` lists every target. Common ones: `make logs`, `make down`, `make migrate-new name=xyz`,
`make migrate-up`, `make test`, `make lint`, `make hash-password`, `make psql`.

## How migrations run

Migrations live in `backend/migrations` and are embedded in the backend binary.
`make up` runs a one-shot `migrate` container (`api migrate up`) before the backend starts.

## Host development

```bash
docker compose up -d db mailpit
make dev-backend    # hot reload with air, connects to localhost:5433
make dev-frontend   # next dev on :3000
```

The Compose project is named `localboost-app` so it does not clash with other local projects.
