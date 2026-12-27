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

The portal API and PostgreSQL run as Compose services. In VS Code, run **AYCMS: Start PostgreSQL & API** to start both in the background. The API waits for the database health check, applies schema migrations, and then starts serving registration requests. Both services restart automatically when Docker restarts unless explicitly stopped. The AYCMS database is published on host port `5433` to avoid conflicting with another PostgreSQL service already using `5432`.

```sh
docker compose up -d --build
```

The migration creates schema only; it does not add attendee, account, or payment records. To apply it directly from the workspace against local PostgreSQL:

```sh
python -m alembic -c services/aycms-api/alembic.ini upgrade head
```

Run the portal in a separate terminal (or use **AYCMS: Start Portal Dev Server**):

```sh
npm --prefix services/aycms-portal run dev
```

The portal's Vite proxy forwards `/api` requests to `http://localhost:8000`. The local portal is available at `http://localhost:5173`, and the API health check is at `http://localhost:8000/api/health`. These development services require this computer and Docker Desktop to remain on; they are not a public internet deployment.

### Deploy the portal to Netlify

The root `netlify.toml` builds from `services/aycms-portal` and publishes its `dist` directory. The portal's `public/_redirects` file sends direct route requests such as `/register` and `/payment/status` back to the React app, preventing Netlify's page-not-found response.

For a live deployment, set `VITE_API_BASE_URL` in Netlify's build environment to the public origin of a separately deployed API, for example `https://api.example.org`. Do not leave it empty or set it to `localhost`; those values only work with the local Vite proxy. The API and PostgreSQL services must be hosted separately from the static Netlify site.

## Current implementation

- Registration with inline validation and required-field warnings
- Personal details and participation-plan selection
- PostgreSQL persistence for the service-based portal API; SQLite remains available to the legacy `app.py` application
- Plan-specific UGX amounts returned to the payment status page
- MTN/Airtel demo payment controls
- One-time password creation after successful demo confirmation
- Password replacement at first login
- Blue IAYL brand styling and responsive attendee dashboard

## African Youth Changemakers Summit 2027

The African Youth Changemakers Summit is organized by the International Assembly of Youth Leaders (IAYL).

- **Dates and location:** April 26-30, 2027, Kenya
- **Fully funded application deadline:** February 15, 2027
- **Programmes:** Leadership training, practical workshops, networking and community changemaking

### Participation plans

| Plan | Fee | Attendance condition |
|---|---:|---|
| Fully funded | Shs. 35,000/= | 37 slots; selection is required |
| Partially funded | Shs. 80,000/= | 88 slots; guaranteed place |
| Self-funded | Shs. 350,000/= | Guaranteed place |

### Payment methods

- MTN Mobile Money and Airtel Money: **Pay Now** opens a phone-number confirmation dialog. Sending live prompts is not enabled until provider integration is configured.
- Airtel merchant code: enter `7319374` in Airtel Money and follow the provider's prompts. Enter the PIN only in the provider menu.
- Bank transfer:
  - Account number: `9030028440382`
  - Account name: `JOSHIE GROUP CO. LIMITED`
  - Bank: `STANBIC BANK`

After approving a mobile-money prompt, the attendee should receive a confirmation message showing payment and attendance status.

## Payment boundary

The official MTN/Airtel payment prompt is not enabled yet. The provider API, merchant credentials and authenticated callback details must be supplied before live collection. The demo confirmation endpoint only demonstrates account activation and must not be exposed in production.

The portal never asks for or stores a mobile-money PIN. Live payment state must come from authenticated provider confirmation.

## Account boundary

After verified payment, the system generates a random one-time password and can deliver it by SMS and email when messaging services are configured. The password expires after 24 hours, is consumed on successful first login, and must be replaced with a new password.

## Repository artifacts

- [Requirements](./.azure/requirements.json)
- [Implementation plan](./.azure/project-plan.md)
