# Product Data Explorer — Full Project (Expanded)

This repository contains:
- `backend/` - NestJS + TypeORM backend
- `frontend/` - Next.js frontend
- `worker/` - Crawlee + Playwright worker skeleton + BullMQ worker
- `docker-compose.yml` - orchestration for Postgres, Redis, backend, frontend, worker
- GitHub Actions CI workflow

Quickstart (with Docker):
1. Build and start all services:
   ```
   docker compose up --build
   ```
2. Backend API: http://localhost:3001
3. Frontend: http://localhost:3000

Notes:
- The NestJS app expects `DATABASE_URL` to point to Postgres.
- Run `backend/infra/init.sql` against Postgres to create initial tables and seed data (or use migrations).
- The worker is a skeleton and must be configured with selectors for the target site before running against a live site.

If you want, I can:
- Run full TypeORM migrations and provide migration files.
- Implement detailed Crawlee selectors for WorldOfBooks.
- Add Swagger and tests for backend.


## Added in this update

- TypeORM migration file to create `product` table (backend/src/migrations).
- Swagger (OpenAPI) is enabled at `/api/docs` in the backend.
- Unit tests for backend ProductService (jest)
- Improved Crawlee worker with robots.txt check and configurable selectors (worker/src/worker.ts)
- `scripts/build_and_push.sh` helper to build and push Docker images.
- GitHub Actions deploy workflow template with placeholders for Render and Vercel.

### Run migrations (example)
```
# Ensure DATABASE_URL points to Postgres
cd backend
# generate or run migrations using TypeORM CLI (requires ts-node)
npm run migrate:run
```
