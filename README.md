# African Youth Changemakers Summit (AYCMS)

AYCMS is a responsive registration and attendee portal for the African Youth Changemakers Summit under the International Assembly of Youth Leaders (IAYL).

The planned portal provides:

- Accessible registration and field validation
- Registration progress and clear status feedback
- MTN and Airtel merchant payment integration after provider onboarding
- Server-side verification of successful payments
- Secure attendee account setup after verified payment
- Attendee sign-in and a summit dashboard
- No QR-code flow

## Project status

This repository currently contains the project requirements and implementation plan. The application itself has not yet been scaffolded.

## User journey

```mermaid
flowchart TD
    A[Visitor opens the summit site] --> B[Review summit and funding information]
    B --> C[Start registration]
    C --> D{Required details valid?}
    D -->|No| E[Show inline validation guidance]
    E --> C
    D -->|Yes| F[Create registration record]
    F --> G[Choose MTN or Airtel]
    G --> H[Complete authorization in the provider-controlled flow]
    H --> I[Provider sends authenticated callback or status]
    I --> J{Payment verified?}
    J -->|No| K[Keep payment pending or show failure]
    K --> L{Retry or revise payment?}
    L -->|Retry| G
    L -->|Exit| M[Return to summit information]
    J -->|Yes| N[Mark registration paid]
    N --> O[Send single-use password setup link]
    O --> P[Attendee opens setup link]
    P --> Q{Link valid and unused?}
    Q -->|No| R[Request a new secure link]
    R --> O
    Q -->|Yes| S[Set attendee password]
    S --> T[Sign in]
    T --> U[View attendee dashboard]
```

### Payment and account boundaries

- The portal never asks for or stores a mobile-money PIN.
- The UGX 30,000 purpose is not assumed until the event owner confirms whether it is a fee or a deposit.
- MTN and Airtel integration is deferred until merchant onboarding and provider API details are confirmed.
- Payment is recorded as paid only after authenticated provider confirmation.
- Attendee accounts are provisioned only after successful payment verification.
- Initial account access uses a time-limited, single-use password setup link.

## Architecture

```mermaid
flowchart LR
    subgraph Client["Attendee browser"]
        UI[React + JavaScript portal]
    end

    subgraph Azure["Microsoft Azure"]
        SWA[Azure Static Web Apps]
        API[FastAPI Python API]
        DB[(Azure Database for PostgreSQL)]
        EMAIL[Azure Communication Services Email]
    end

    subgraph Providers["External payment providers"]
        MTN[MTN Merchant API]
        AIRTEL[Airtel Merchant API]
    end

    UI --> SWA
    SWA --> API
    API --> DB
    API --> MTN
    API --> AIRTEL
    MTN -->|Signed callback or verified status| API
    AIRTEL -->|Signed callback or verified status| API
    API -->|Setup link| EMAIL
    EMAIL -->|Delivery| UI
```

### Data model

The implementation will maintain durable records for:

- Registrations and participant details
- Summit and participation status
- Payment attempts and provider-confirmed payment state
- Attendee accounts and password setup tokens
- Authentication and session state

Provider credentials and setup tokens will be handled as secrets and never stored in browser code or source control.

## Planned technology

| Area | Technology |
|------|------------|
| Frontend | JavaScript, React, Vite |
| Frontend UI | Fluent UI v9 |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| Frontend hosting | Azure Static Web Apps |
| API hosting | Azure App Service |
| Payment verification | MTN/Airtel provider APIs and authenticated callbacks |
| Account setup | Time-limited, single-use setup links |
| Frontend tests | Vitest |
| Backend tests | pytest |

## Local development

The planned local stack is not yet implemented. The intended workflow is:

1. Scaffold the React frontend and FastAPI backend.
2. Run PostgreSQL through Docker Compose.
3. Start the API and frontend as separate services.
4. Configure provider sandbox credentials only after completing merchant onboarding.

## Repository artifacts

- [Requirements](./.azure/requirements.json)
- [Implementation plan](./.azure/project-plan.md)
