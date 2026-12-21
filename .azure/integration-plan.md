# Integration Plan

## Backend
- Project: `services/aycms-api`
- Framework: FastAPI with Pydantic
- Run: `python -m uvicorn app.main:app --host 0.0.0.0 --port 8000`
- Working directory: `services/aycms-api`
- Health: `GET /api/health`
- Build/check: `python -m compileall app`
- Test command: `python -m pytest tests -q`

## Frontend
- Project: `services/aycms-portal`
- Build: `npm --prefix services/aycms-portal run build`
- Dev: `npm --prefix services/aycms-portal run dev`
- API seam: `src/api/index.ts`
- Client interface: `src/api/index.ts`
- Live implementation: `src/api/client.ts`
- Live-data seam: `src/api/index.ts`
- Mock implementation, state, data, and preview component removed.
- Vite `/api` proxy targets `http://localhost:8000`.

## API routes
- `GET /api/health`
- `GET /api/summit/overview`
- `POST /api/registrations`
- `GET /api/registrations/{id}`
- `POST /api/payments/provider-callback`
- `GET /api/payments/{id}/status`
- `POST /api/auth/one-time/request`
- `POST /api/auth/password/change`
- `POST /api/auth/login`
- `GET /api/attendee/me`

## Database
- Existing local fallback: SQLite via `aycms.db`
- Approved service: PostgreSQL
- Migration tool: Alembic (`python -m alembic`)
- Migration directory: `services/aycms-api/migrations`
- Environment: `DATABASE_URL`, `ENVIRONMENT`, `JWT_SECRET`, `JWT_ALGORITHM`, `JWT_EXPIRY_MINUTES`, `PAYMENT_CALLBACK_SECRET`
- Explicit requirement: create schema migrations only; do not seed data.

## Shared types
- Frontend types currently live in `services/aycms-portal/src/api/index.ts`.
- Backend schemas live in `services/aycms-api/app/schemas/routes.py`.
- Integration should align and extract shared typed contracts where practical without changing route call sites.

## Services
- Essential: PostgreSQL, API host, Static Web Apps
- Enhancement: Azure Communication Services Email/SMS
- Enhancement communication must retain a local logging fallback and must not block paid-account provisioning.

## Integration results

- Added `migrations/versions/0001_initial_schema.py` for registrations, accounts, and payments. The migration contains schema only and was applied successfully to a temporary SQLite database; PostgreSQL dialect SQL generation also succeeded.
- PostgreSQL apply remains pending: Docker Compose could not connect to the Docker Desktop engine, and no PostgreSQL server was listening on port 5432. Compose now waits for PostgreSQL health and applies Alembic before starting the API.
- Backend compile passed; backend tests: 4 passed. All API routes returned their expected success or clean auth/validation status; no `500` responses.
- Portal TypeScript/production build passed. Browser loaded the summit overview through Vite's `/api` proxy; `GET /api/summit/overview` returned `200` and rendered live backend data. Portal unit tests still exit nonzero in this local Vitest/Fluent UI dependency setup; the output is dominated by missing dependency sourcemap warnings.
- Mock client/data/state files and preview switcher were removed. A source scan found no `mock`, `mockData`, or `previewState` references under the portal `src/` directory.
- Project remains `Integrating` until the migration is applied against a running PostgreSQL instance.
