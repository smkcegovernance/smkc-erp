# Phase 4C — Next.js Portal to External API Integration

## Overview
Phase 4C connects the SMKC e-Participation Next.js Portal to the separate SMKC e-Participation External API Server (`/api/v1`) using **Pattern B (Browser → Next.js BFF & Server Components → External API Server `/api/v1` → Oracle Database 12c)**.

- The Next.js Portal never connects directly to Oracle Database and never holds `oracledb` or Oracle credentials.
- External API origins (`EXTERNAL_API_BASE_URL`), timeouts (`EXTERNAL_API_TIMEOUT_MS`), and admin bearer tokens (`smkc_ext_api_session`, `HttpOnly`, `SameSite=Lax`) remain strictly server-side inside Next.js.

## Mode Selection (`SMKC_PORTAL_DATA_MODE`)
| Mode | Behavior | Silent Mock Fallback? |
| --- | --- | --- |
| `mock` (default) | Uses Phase 1–3 synthetic fixtures and local preview guards | N/A |
| `external-api` | Calls External API Server (`/api/v1`) via `src/lib/api/` and `/api/bff/*` | **Never** — renders bilingual `ApiServiceUnavailableNotice` with `correlationId` |

## Portal BFF Architecture
- **Configuration & Errors:** `src/lib/api/config.ts`, `src/lib/api/errors.ts`, `src/lib/api/client.ts` (`AbortController` timeout, `x-correlation-id` propagation, malformed JSON & network error mapping).
- **Typed API Modules (`server-only`):** `src/lib/api/public-api.ts`, `src/lib/api/auth-api.ts`, `src/lib/api/admin-api.ts`, `src/lib/api/admin-mapper.ts`, `src/lib/api/bff-helpers.ts`.
- **BFF Route Handlers (`src/app/api/bff/`):**
  - Public: `POST /api/bff/applications`, `GET /api/bff/applications/[reference]/acknowledgement`, `POST /api/bff/applications/track/challenge`, `POST /api/bff/applications/track`
  - Auth: `POST /api/bff/auth/login`, `POST /api/bff/auth/logout`, `GET /api/bff/auth/session`
  - Admin: `GET /api/bff/admin/dashboard`, `GET /api/bff/admin/applications`, `GET /api/bff/admin/applications/[reference]`, `POST /api/bff/admin/applications/[reference]/start-scrutiny`, `PUT /api/bff/admin/applications/[reference]/eligibility/[criterion]`, `PUT /api/bff/admin/applications/[reference]/documents/[document]`, `POST /api/bff/admin/applications/[reference]/accept`, `POST /api/bff/admin/applications/[reference]/reject`, `GET /api/bff/admin/reports`

## Live Oracle 12c Status
- Portal ↔ External API integration has been verified end-to-end against `services/smkc-api-server` using its `InMemoryApiRepositories` synthetic dev adapter.
- Execution against a live Oracle Database 12c Dev/Test instance remains pending authorized SMKC Oracle connectivity.
