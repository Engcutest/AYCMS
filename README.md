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

## GYC 2027 programme and participation plans

The [Global Youth Convention 2027 in Berlin](https://headwayinstitute.org/global-youth-convention-2027-berlin/) is a separate HISA programme from this African Youth Changemakers Summit portal.

- **Event:** Global Youth Convention (GYC) 2027, 4th edition
- **Dates and location:** June 1-4, 2027, Berlin, Germany
- **Eligibility:** Ages 18-45; applicants from every country
- **Scholarship deadline:** March 10, 2027
- **Results:** Announced March 25, 2027
- **Programme:** Keynote speeches, leadership training, interactive workshops, Youth Statements, networking and a graduation ceremony with a certificate
- **Themes:** Youth leading the final stretch of the 2030 Agenda and three years of youth action ahead of the SDG Summit

### Available participation plans

| GYC 2027 plan | Availability | Programme benefits shown by HISA |
|---|---:|---|
| Fully funded scholarship | 70 seats | International roundtrip airfare, 4-star twin-sharing accommodation, visa support, summit meals and breakfast, full forum/networking access, certification, merchandise and speaking opportunities |
| Partially funded scholarship | 100 seats | 4-star twin-sharing accommodation, visa support, summit meals and breakfast, full forum/networking access, certification, merchandise and speaking opportunities |
| Forum access scholarship | 130 seats | Visa support, summit meals, full forum/networking access, certification, merchandise and speaking opportunities |
| Invitation letter | $99 / $149 shown | Guaranteed place, official invitation letter, comprehensive visa support, visa checklist and embassy coordination; opportunity to upgrade |
| Forum access pass | $199 / $349 shown | Invitation and visa support, summit meals, full forum/networking access, certification, merchandise and speaking opportunities |
| Self-funded plan | $445 / $749 shown | 4-star twin-sharing accommodation, invitation and visa support, summit meals and breakfast, full forum/networking access, certification, merchandise and speaking opportunities |

Scholarships are merit-based and require one application. Paid delegates arrange and pay for their own flights and visa fees. Germany is in the Schengen Area; visa approval is made by the embassy or consulate and is not guaranteed. Confirm current prices, availability and terms directly with HISA before using a plan as authoritative.

This app currently implements one AYCMS/IAYL registration plan: **UGX 30,000** with MTN/Airtel demo payment controls. It does not collect GYC 2027 applications or accept GYC 2027 scholarship, invitation-letter, access-pass or self-funded payments.

## Payment boundary

The official MTN/Airtel payment prompt is not enabled yet. The provider API, merchant credentials and authenticated callback details must be supplied before live collection. The demo confirmation endpoint only demonstrates account activation and must not be exposed in production.

The portal never asks for or stores a mobile-money PIN. Live payment state must come from authenticated provider confirmation.

## Account boundary

After verified payment, the system generates a random one-time password and can deliver it by SMS and email when messaging services are configured. The password expires after 24 hours, is consumed on successful first login, and must be replaced with a new password.

## Repository artifacts

- [Requirements](./.azure/requirements.json)
- [Implementation plan](./.azure/project-plan.md)
