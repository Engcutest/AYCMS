# Project Plan

**Status**: Integrated
**Created**: 2026-12-20
**Mode**: NEW
**Execution Mode**: auto

---

## 1. Project Overview

**Goal**: Build a responsive registration and attendee portal for the African Youth Changemakers Summit organized under the International Assembly of Youth Leaders. The project validates and persists registrations, verifies mobile-money payments server-to-server, and provisions a secure attendee account only after payment is confirmed.

**Confirmed decisions**:
- First name, last name, gender, date of birth, phone number, and nationality are required.
- Email is optional, but strongly encouraged and used for account delivery when supplied.
- UGX 30,000 is described as the registration fee.
- The initial credential is a one-time password delivered by SMS and email when available.
- The portal's initial credential is consumed on first successful sign-in and must be replaced with a new password.

**App Type**: SPA + API

**API Login**: Yes

**Mode**: NEW

**Deployment Plan**: No deployment plan found

---

## 2. Backend - FastAPI

| Component | Technology |
|-----------|-----------|
| **Language** | Python |
| **Runtime** | CPython |
| **Framework** | Python standard-library HTTP server |
| **Package Manager** | pip |
| **Test Runner** | pytest |
| **Mocking Library** | unittest.mock |
| **Test Command** | python -m pytest |
| **Orchestration** | docker-compose |

---

## 3. Frontend - Web App

| Component | Technology |
|-----------|-----------|
| **Language** | JavaScript |
| **Framework** | React + Vite |
| **Package Manager** | npm |
| **Test Runner** | vitest |
| **Mocking Library** | vi.mock |
| **Test Command** | npm test |

---

## 4. Services Required

| Azure Service | Role in App | Environment Variable | Default Value (Local) | Classification |
|---------------|------------|---------------------|----------------------|----------------|
| Azure Database for PostgreSQL | Primary registration, payment-state, and attendee-account data store | DATABASE_URL | postgresql://postgres:postgres@localhost:5432/aycms | Essential |
| Azure App Service | Host the Python FastAPI API | API_BASE_URL | http://localhost:8000 | Essential |
| Azure Static Web Apps | Host the JavaScript React portal | VITE_API_BASE_URL | http://localhost:8000 | Essential |
| Azure Communication Services Email / SMS | Deliver one-time attendee passwords securely | EMAIL_SERVICE_CONNECTION_STRING | http://localhost:1025 | Enhancement |

---

## 5. Prerequisites

### Run

| Tool | Service(s) | Installed | Version |
|------|------------|-----------|---------|
| Node.js | frontend | ✅ | v26.15.0 |
| npm | frontend | ✅ | 11.21.3 |
| Python | backend | ✅ | Python 3.15.3 |
| pip | backend | ❓ | Requires compatible FastAPI/Python environment |

### Debug

| Tool | Service(s) | Installed | Version |
|------|------------|-----------|---------|
| Docker | PostgreSQL local emulator | ❓ | Docker CLI/engine status unconfirmed |
| Docker Compose | PostgreSQL local emulator | ❓ | Compose status unconfirmed |
| Edge or Chrome | frontend | ❓ | Browser availability unconfirmed |
| ms-python.python | backend | ✅ | 2026.14.0 |
| ms-python.debugpy | backend | ✅ | 2026.6.0 |

---

## 6. Design System & UI

**Component Library**: Fluent UI v9

**Style Direction**: Youthful, trustworthy, and achievement-focused. Use the IAYL blue logo as the primary brand color, pale blue surfaces, open spacing, clear progress states, and visible validation and payment warnings.

**Typography**: Segoe UI Variable, system-ui

### Color Palette

| Token | Hex | Usage |
|-------|-----|-------|
| `primary` | `#205EA8` | Summit branding, primary registration actions, active steps |
| `accent` | `#6FA7DF` | Achievement highlights, selected progress markers |
| `surface` | `#F4F8FC` | Page and card backgrounds |
| `text` | `#17324D` | Headings and body copy |
| `muted` | `#60758A` | Supporting text, field hints, timestamps |
| `border` | `#D7E2EC` | Input and card boundaries |

### Pages

| Page | Route | Purpose | Layout |
|------|-------|---------|--------|
| Summit Overview | `/` | Introduce the summit and explain registration progress | header, nav, hero, main, actions, footer |
| Registration | `/register` | Collect attendee details and validate them before payment | header, nav, form, actions, footer |
| Payment Status | `/payment/status` | Show pending, successful, or failed provider confirmation | header, nav, main, action-bar, footer |
| Attendee Sign In | `/attendee/login` | Authenticate an approved attendee | header, main, form, actions, footer |
| Attendee Dashboard | `/attendee/dashboard` | Show registration, payment, and summit information | header, nav, sidebar, main, card-list, actions, footer |
| Password Change | `/attendee/password/change` | Replace the consumed one-time password | header, main, form, actions, footer |

### Sample Content

For each page above, use this shared domain content:

```
Summit Overview — summit:
| Name | Location | Date | Status |
| African Youth Changemakers Summit | Kampala, Uganda | 2027 | Registration open |
| IAYL Leadership Forum | Kampala, Uganda | 2027 | Limited funding |

Registration — participant:
| Field | Example | Validation |
| Full name | Amina Nakato | Required |
| Email | amina.nakato@example.org | Valid email |
| Country | Uganda | Required |
| Participation reason | Community climate leadership | Minimum 20 characters |

Payment Status — transaction:
| Reference | Amount | Provider | Status |
| AYCMS-2027-1048 | UGX 30,000 | MTN / Airtel | Awaiting provider confirmation |

Attendee Sign In — account: account name: Amina Nakato · email: amina.nakato@example.org
Attendee Dashboard — profile: Amina Nakato · Uganda · Climate Youth Network · Fully funded seat
Password Setup — password requirements: 12+ characters · upper and lower case · number · symbol
```

---

## 7. Project Structure

```
aycms/
├── .azure/
│   └── project-plan.md
├── services/
│   ├── aycms-api/
│   │   ├── app/
│   │   │   ├── api/
│   │   │   ├── models/
│   │   │   ├── schemas/
│   │   │   ├── services/
│   │   │   └── main.py
│   │   └── tests/
│   └── aycms-portal/
│       ├── src/
│       │   ├── components/
│       │   ├── pages/
│       │   ├── services/
│       │   └── test/
│       └── package.json
├── compose.yaml
└── README.md
```

---

## 8. Route Definitions

| # | Method | Path | Description | Request Body | Response Body | Status Codes |
|---|--------|------|-------------|-------------|--------------|-------------|
| 1 | GET | `/api/health` | Health check | — | `{ status, services }` | 200, 503 |
| 2 | POST | `/api/registrations` | Create and validate a registration | Participant details | Registration summary and payment session | 201, 422 |
| 3 | GET | `/api/registrations/{id}` | Retrieve registration status | — | Registration and payment state | 200, 404 |
| 4 | POST | `/api/payments/provider-callback` | Receive and verify an authenticated provider callback | Signed provider payload | Verified payment acknowledgment | 200, 400, 401, 409 |
| 5 | GET | `/api/payments/{id}/status` | Get server-confirmed payment status | — | Payment status | 200, 404 |
| 6 | POST | `/api/auth/one-time/request` | Issue or resend a one-time password | Email or phone | Generic acceptance response | 202, 429 |
| 7 | POST | `/api/auth/password/change` | Replace a consumed one-time password | Identifier and replacement password | Success confirmation | 200, 400, 403, 422 |
| 8 | POST | `/api/auth/login` | Authenticate an attendee | Email and password | Authenticated session | 200, 401, 403 |
| 9 | GET | `/api/attendee/me` | Retrieve the signed-in attendee profile | — | Attendee profile and summit status | 200, 401 |
| 10 | GET | `/api/summit/overview` | Retrieve summit and forum details | — | Summit overview | 200 |

---

## 9. Next Steps

1. ✅ Run **azure-project-scaffold** to execute this plan
2. ✅ Run **azure-project-integrate** to wire the frontend to live data, smoke-test the backend, and create the migrations
3. ✅ Configure local debugging and env templates (`.vscode/launch.json`, `.vscode/tasks.json`, `.env.example` files) and verify all API & portal tests pass
4. Run the **azure-deploy** agent when ready for cloud provisioning and deployment; it uses **azure-app-onboard** for architecture, cost estimation, IaC generation, provisioning, and health verification
