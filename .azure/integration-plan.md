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

- Added `migrations/versions/0001_initial_schema.py` for registrations, accounts, and payments. The migration contains schema only and applied successfully to the local PostgreSQL `aycms` database.
- PostgreSQL route smoke passed for every route: successful reads/writes and expected auth responses; no `500` responses. Fixed a boolean binding discovered by the PostgreSQL registration insert.
- Portal TypeScript/production build passed. Vite proxy verification returned `200` for `GET /api/summit/overview` and `201` for `POST /api/registrations` against PostgreSQL.
- Two uniquely tagged smoke registrations and their related records were removed; `registrations`, `accounts`, and `payments` are empty after verification.
- Mock client/data/state files and preview switcher were removed. A source scan found no `mock`, `mockData`, or `previewState` references under the portal `src/` directory.
- Portal unit tests now pass (`5/5` passed in Vitest) after routing `@fluentui/react-icons` to its CommonJS build during tests and adding an in-memory `localStorage` fallback for Node 26/jsdom. Production build and E2E API checks pass.
- Backend API tests expanded and pass (`6/6` passed in pytest), including PostgreSQL `IntegrityError` handling in `record_payment`, identifier conflict handling (`409`), duplicate callback protection, OTP consumption/replacement flow, and phone-only registration with failed payment callback.
- Added VS Code debug configurations (`.vscode/launch.json`, `.vscode/tasks.json`) and `.env.example` templates for both services.
