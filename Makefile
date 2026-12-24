SHELL := /bin/bash
.DEFAULT_GOAL := help

COMPOSE := docker compose
GOLANGCI_IMAGE := golangci/golangci-lint:v2.15.0-alpine
SQLC_IMAGE := sqlc/sqlc:1.31.1

# Host-side DATABASE_URL for dev-backend (the db container is published on 127.0.0.1:$DB_HOST_PORT).
HOST_DATABASE_URL ?= postgres://localboost:localboost@localhost:5433/localboost?sslmode=disable

.PHONY: help setup up down logs dev-backend dev-frontend migrate-up migrate-down migrate-status migrate-new \
        sqlc test lint fmt build hash-password psql

help: ## List targets
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-16s\033[0m %s\n", $$1, $$2}'

setup: ## Copy .env.example to .env (if missing) and install deps
	@test -f .env || (cp .env.example .env && echo "created .env from .env.example")
	cd backend && go mod download
	cd frontend && npm ci

up: ## Build and start frontend, backend, db, mailpit (runs migrations first)
	$(COMPOSE) up -d --build

down: ## Stop all services
	$(COMPOSE) down

logs: ## Tail logs of all services
	$(COMPOSE) logs -f --tail=100

dev-backend: ## Run backend on the host with hot reload (air); needs `docker compose up -d db mailpit`
	cd backend && set -a && source ../.env && set +a && \
	  DATABASE_URL="$(HOST_DATABASE_URL)" SMTP_HOST=localhost go tool air

dev-frontend: ## Run frontend dev server on the host
	-$(COMPOSE) stop frontend # frees port 3000
	cd frontend && npm run dev

migrate-up: ## Apply all pending migrations
	$(COMPOSE) run --rm --build migrate migrate up

migrate-down: ## Roll back the last migration
	$(COMPOSE) run --rm migrate migrate down

migrate-status: ## Show migration status
	$(COMPOSE) run --rm migrate migrate status

migrate-new: ## Create a new SQL migration: make migrate-new name=xyz
	@test -n "$(name)" || (echo "usage: make migrate-new name=xyz" && exit 1)
	cd backend && go tool goose -dir migrations create $(name) sql

sqlc: ## Generate sqlc code (runs in Docker)
	docker run --rm -u $$(id -u):$$(id -g) -v "$(CURDIR)/backend:/src" -w /src $(SQLC_IMAGE) generate

test: ## Run backend and frontend tests
	cd backend && go test -race ./...
	cd frontend && npm run typecheck

lint: ## golangci-lint (Docker) + eslint
	docker run --rm -v "$(CURDIR)/backend:/app" -w /app $(GOLANGCI_IMAGE) golangci-lint run ./...
	cd frontend && npm run lint

fmt: ## gofmt + prettier
	cd backend && gofmt -w .
	cd frontend && npm run format

build: ## Build production images
	$(COMPOSE) build

hash-password: ## Generate an argon2id hash for ADMIN_PASSWORD_HASH
	@read -rsp "Admin password (min 12 chars): " pw && echo && \
	  printf '%s\n' "$$pw" | (cd backend && go run ./cmd/api hash-password)

psql: ## Open psql in the db container
	$(COMPOSE) exec db psql -U $${POSTGRES_USER:-localboost} -d $${POSTGRES_DB:-localboost}
