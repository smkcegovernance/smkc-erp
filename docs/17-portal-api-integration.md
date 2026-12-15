# Phase 4C — Next.js Portal to External API Integration

## Overview
Phase 4C connects the SMKC e-Participation Next.js Portal to the separate SMKC e-Participation External API Server (`/api/v1`) using **Pattern B (Browser → Next.js BFF & Server Components → External API Server `/api/v1` → Oracle Database 12c)**.

- The Next.js Portal never connects directly to Oracle Database and never holds `oracledb` or Oracle credentials.
- External API origins (`EXTERNAL_API_BASE_URL`), timeouts (`EXTERNAL_API_TIMEOUT_MS`), portal service credentials (`EXTERNAL_API_PORTAL_CLIENT_ID` / `EXTERNAL_API_PORTAL_CLIENT_SECRET` sent as `X-EP-Client-ID` and `X-EP-Client-Secret`), and admin bearer tokens (`smkc_ext_api_session`, `HttpOnly`, `SameSite=Lax`) remain strictly server-side inside Next.js.

## Integrated `apismkc-1` Backend (`SMKC.eParticipation.Api`)
- `apismkc-1` (`SmkcApi` + referenced `SMKC.eParticipation.Api`) serves the authoritative `/api/v1/*` contract against Oracle 12c (`database/oracle12c/` `EP_*` tables, sequences, and views) using `Oracle.ManagedDataAccess`.
- `PortalAuthenticationHandler` in `SMKC.eParticipation.Api` validates `X-EP-Client-ID` and SHA-256 `X-EP-Client-Secret` (`Ep_PortalClientId` / `Ep_PortalClientSecretHash` in `Web.config`) on `/api/v1/applications*`, `/api/v1/auth*`, `/api/v1/admin*`, and all non-GET `/api/v1/*` routes, while existing `SmkcApi` ERP routes remain isolated on `ApiKeyAuthenticationHandler`.

## Mode Selection (`SMKC_PORTAL_DATA_MODE`)
| Mode | Behavior | Silent Mock Fallback? |
| --- | --- | --- |
| `mock` (default) | Uses Phase 1–3 synthetic fixtures and local preview guards | N/A |
| `external-api` | Calls External API Server (`/api/v1`) via `src/lib/api/` and `/api/bff/*` | **Never** — renders bilingual `ApiServiceUnavailableNotice` with `correlationId` |

## Portal BFF Architecture
- **Configuration & Errors:** `src/lib/api/config.ts`, `src/lib/api/errors.ts`, `src/lib/api/client.ts` (`AbortController` timeout, `x-correlation-id` propagation, malformed JSON & network error mapping).
- **Typed API Modules (`server-only`):** `src/lib/api/public-api.ts`, `src/lib/api/auth-api.ts`, `src/lib/api/admin-api.ts`, `src/lib/api/admin-mapper.ts`, `src/lib/api/bff-helpers.ts`.
- **BFF Route Handlers (`src/app/api/bff/`):**
  - Health: `GET /api/bff/health` (calls `/api/v1/health` on `EXTERNAL_API_BASE_URL` to verify Vercel → `apismkc-1` → Oracle connectivity)
  - Public: `POST /api/bff/applications`, `GET /api/bff/applications/[reference]/acknowledgement`, `POST /api/bff/applications/track/challenge`, `POST /api/bff/applications/track`
  - Auth: `POST /api/bff/auth/login`, `POST /api/bff/auth/logout`, `GET /api/bff/auth/session`
  - Admin: `GET /api/bff/admin/dashboard`, `GET /api/bff/admin/applications`, `GET /api/bff/admin/applications/[reference]`, `POST /api/bff/admin/applications/[reference]/start-scrutiny`, `PUT /api/bff/admin/applications/[reference]/eligibility/[criterion]`, `PUT /api/bff/admin/applications/[reference]/documents/[document]`, `POST /api/bff/admin/applications/[reference]/accept`, `POST /api/bff/admin/applications/[reference]/reject`, `GET /api/bff/admin/reports`

## Vercel Frontend → `apismkc-1` Backend Connection Setup
1. **Deploy / expose `apismkc-1` over HTTPS:** Vercel runs in the cloud and cannot reach `localhost` or private LAN IPs (`192.168.*`) directly. Expose `apismkc-1` (`SmkcApi` + `SMKC.eParticipation.Api`) via an authorized HTTPS IIS gateway/reverse proxy (or a temporary tunnel during testing).
2. **Generate portal service credentials:**
   - Choose a client ID (e.g. `smkc-ep-vercel-prod`) and a strong random secret (`EXTERNAL_API_PORTAL_CLIENT_SECRET`).
   - Compute the lowercase SHA-256 hex digest of the secret and set `Ep_PortalClientId` and `Ep_PortalClientSecretHash` in `apismkc-1` `Web.config`.
3. **Configure Vercel Project Environment Variables (Server-Side — never `NEXT_PUBLIC_*`):**
   - `SMKC_PORTAL_DATA_MODE=external-api`
   - `EXTERNAL_API_BASE_URL=https://<your-apismkc-https-origin>` (no trailing slash)
   - `EXTERNAL_API_TIMEOUT_MS=8000`
   - `EXTERNAL_API_PORTAL_CLIENT_ID=<same as Ep_PortalClientId>`
   - `EXTERNAL_API_PORTAL_CLIENT_SECRET=<plaintext secret matching Ep_PortalClientSecretHash>`
   - `NEXT_PUBLIC_APP_NAME=SMKC e-Participation`
   - `NEXT_PUBLIC_DEFAULT_LOCALE=mr`
4. **Verify live connection:** Visit `https://<your-vercel-domain>/api/bff/health` and confirm `ok: true` with `apiVersion: "v1"` and `databaseHealthy: true`.

## Live Oracle 12c / `apismkc-1` Status
- The Next.js BFF is connected locally to the existing `SmkcApi` host at `http://localhost:57031`.
- `GET /api/v1/health`, programme, programme-course, course-detail and availability endpoints have been verified against WCWC and return the required `{ ok, data }` envelope.
- WCWC currently contains the verified initial master: 1 programme, 19 courses, 1,170 seats, 96 eligibility criteria/notes and 209 proposed document requirements.
- Submission/acknowledgement, citizen verification/tracking, admin sessions/RBAC, scrutiny, decisions and reports are implemented in the merged .NET backend and were smoke-tested against WCWC.
- Synthetic test application records were removed after verification. Registration remains disabled and capacity counters remain zero.
- `smkc_ext_api_session` and portal client credentials remain server-side and must never be exposed through `NEXT_PUBLIC_*`.
