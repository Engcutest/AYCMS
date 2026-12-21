# African Youth Changemakers Summit (AYCMS)

Responsive registration and attendee portal for the African Youth Changemakers Summit under the International Assembly of Youth Leaders (IAYL).

## Run locally

```powershell
python app.py
```

Open:

- `http://localhost:8000` - registration
- `http://localhost:8000/portal` - attendee portal

## API and portal services

The service-based API uses PostgreSQL in the Compose setup. Compose waits for PostgreSQL, applies the schema migration, and then starts the API:

```sh
docker compose up --build
```

The migration creates schema only; it does not add attendee, account, or payment records. To apply it directly from the workspace against local PostgreSQL:

```sh
python -m alembic -c services/aycms-api/alembic.ini upgrade head
```

Run the portal in a separate terminal:

```sh
npm --prefix services/aycms-portal run dev
```

The portal's Vite proxy forwards `/api` requests to `http://localhost:8000`.

## Current implementation

- Three-step registration with progress, inline validation and required-field warnings
- Personal, motivation and payment sections
- SQLite persistence
- UGX 30,000 registration fee
- MTN/Airtel demo payment controls
- One-time password creation after successful demo confirmation
- Password replacement at first login
- Blue IAYL brand styling and responsive attendee dashboard

## Payment boundary

The official MTN/Airtel payment prompt is not enabled yet. The provider API, merchant credentials and authenticated callback details must be supplied before live collection. The demo confirmation endpoint only demonstrates account activation and must not be exposed in production.

The portal never asks for or stores a mobile-money PIN. Live payment state must come from authenticated provider confirmation.

## Account boundary

After verified payment, the system generates a random one-time password and can deliver it by SMS and email when messaging services are configured. The password expires after 24 hours, is consumed on successful first login, and must be replaced with a new password.

## Repository artifacts

- [Requirements](./.azure/requirements.json)
- [Implementation plan](./.azure/project-plan.md)
