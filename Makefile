.PHONY: dev dev-infra build lint format clean db-migrate db-generate db-seed db-reset docker-up docker-down loadtest install

# ============================================================
# Inferlytics — Project Commands
# ============================================================

# --- Development ---
install:
	npm install

dev:
	npx turbo dev

dev-api:
	npm run dev --workspace=apps/api

dev-web:
	npm run dev --workspace=apps/web

# --- Infrastructure ---
dev-infra:
	docker compose -f docker/docker-compose.yml up postgres redis -d

# --- Build ---
build:
	npx turbo build

# --- Database ---
db-migrate:
	npm run migrate --workspace=packages/db

db-generate:
	npm run generate --workspace=packages/db

db-seed:
	npm run seed --workspace=packages/db

db-reset:
	npm run reset --workspace=packages/db

db-studio:
	npx prisma studio --schema=packages/db/prisma/schema.prisma

# --- Docker ---
docker-up:
	docker compose -f docker/docker-compose.yml up --build -d

docker-down:
	docker compose -f docker/docker-compose.yml down

docker-logs:
	docker compose -f docker/docker-compose.yml logs -f

docker-clean:
	docker compose -f docker/docker-compose.yml down -v --rmi local

# --- Quality ---
lint:
	npx turbo lint

format:
	npm run format

format-check:
	npm run format:check

# --- Load Testing ---
loadtest:
	k6 run loadtest/k6/ingestion-stress.js

loadtest-chat:
	k6 run loadtest/k6/chat-flow.js

# --- Cleanup ---
clean:
	npx turbo clean
	rm -rf node_modules
	docker compose -f docker/docker-compose.yml down -v
