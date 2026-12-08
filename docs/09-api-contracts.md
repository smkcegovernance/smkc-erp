# 09 — API Contracts

**Document Status:** Phase 4A Realigned (`/api/v1` External API Contract Defined in [`16-external-api-v1-contract.md`](16-external-api-v1-contract.md))  
**Architectural Split:** Next.js Route Handlers (`src/app/api/*`) act strictly as Portal BFF / Phase 2–3 isolated dev-test routes. Authoritative production APIs live on the separate External API Server under `/api/v1` (Phase 4B).

---

## 1. API Architecture Constraints

- All backend APIs will be implemented strictly as **Next.js App Router Route Handlers** under `src/app/api/`.
- No Express.js or separate backend framework is permitted.
- Actual request/response payloads, authentication headers/cookies, and validation schemas remain **preliminary** until pending business rules and Phase 2 backend specifications are approved.

---

## 2. Active Phase 0 Endpoint

### `GET /api/health`
- **File:** [`src/app/api/health/route.ts`](../src/app/api/health/route.ts)
- **Purpose:** Verifies Next.js Route Handler execution and confirms no production Oracle database connection is active.
- **Response (`200 OK`):**
  ```json
  {
    "status": "initialized",
    "application": "SMKC e-Participation",
    "phase": "Phase 0 — Project Initialization & Architecture Setup",
    "databaseConnected": false
  }
  ```

---

## 3. Planned Route Handler Groups (Future Phases — Subject to Confirmation)

| Route Prefix | Intended Phase | Planned Responsibility | Pending Dependencies |
| --- | --- | --- | --- |
| `/api/public/programmes` | Phase 2 | Read active programmes, courses & availability | Final registration date rules |
| `/api/public/applications` | Phase 2 | Submit application & return unique Application No. | Duplicate rule, OTP, doc checklist, app number format |
| `/api/public/applications/track` | Phase 2 | Secure status tracking lookup | Verification method (OTP / DOB / App No.) |
| `/api/auth/*` | Phase 3 | Admin login, logout, session refresh | Session lifetime & account provisioning rules |
| `/api/admin/courses/*` | Phase 2/3 | Course configuration & capacity status | Admin role permissions |
| `/api/admin/applications/*` | Phase 2/3 | Search, filter, inspect docs, accept/reject (`rejectionReason` mandatory) | Approval hierarchy & correction workflow |
| `/api/admin/reports/*` | Phase 2/3 | Course/status reporting & exports | Required report formats (Excel/PDF) |

---

## 4. Phase 1.4 & Phase 1.5 Preliminary Integration Notes (Future Phase 2+ Only)

Phases 1.4 and 1.5 operate **strictly client-side with synthetic fixtures** and zero active submission, sequence-generation, or tracking API endpoints. When Phase 2 backend Route Handlers are implemented:
- All frontend validations in [`src/validations/application-form.ts`](../src/validations/application-form.ts) (course slug, personal fields, residential proof selection, criterion-linked responses, file MIME types, byte size limits, and final declaration) must be re-executed authoritatively on the server.
- **Confirmed Receipt & Application Number (`POST /api/public/applications`):** Real acknowledgement views must render strictly from a committed server transaction returning an authoritative reference number (proposed convention `SMKC-{PROGRAMME_CODE}-{YEAR}-{SEQUENCE}`, pending approval) — never browser timestamps or frontend counters.
- **Controlled Status Disclosure (`GET` / `POST /api/public/applications/track`):** Production status lookup must enforce approved applicant identity verification (OTP / DOB / authorized rule) and strict data minimization (omitting Aadhaar, bank details, and private uploaded files) while disclosing administrative rejection reasons (`BR-08`) only for `REJECTED` records.
- Document uploads (`PDF`, `JPG`, `PNG` within configured server byte limits) must write solely to private storage outside `public/` and never return public static paths.
- Capacity limits (`संख्या`) and permanent closure must be enforced via atomic Oracle transactions (`SELECT ... FOR UPDATE` or conditional updates) rather than client flags.

---

## 5. Phase 1.6 & Phase 1.7 Admin Scrutiny & In-Memory Demonstration Notes

Phase 1.6–1.7 Admin Portal routes run strictly from in-memory session state (`AdminMockStateProvider`) seeded by server-guarded module helpers (`getAdminPortalDataset` / `getInitialAdminScrutinyRecords`) with zero active `/api/admin/*` or `/api/auth/*` endpoints:
- No login credential submission handler exists on `/admin/login` (inputs and Sign In remain disabled until `/api/auth/*` in Phase 2/3).
- In Phase 1.7, criterion/document verification markings, optional remarks, and `SUBMITTED -> UNDER_REVIEW -> ACCEPTED | REJECTED` demonstration transitions update ephemeral browser React state only and reset cleanly on reload or **Reset Demonstration**.
- **Phase 2+ Backend Scrutiny & Audit Contract Requirements:** Future Route Handlers (`POST /api/admin/applications/[id]/decision`, verification save endpoints) must execute inside atomic Oracle DB transactions generating authoritative server timestamps, verified officer IDs, immutable decision audit log rows, server-enforced mandatory non-empty `rejectionReason` (`BR-08`), final-state locks (no unauthorized reopening), and invariant course capacity counts (`BR-03`, `BR-04`).

---

## 6. Active Phase 2 Route Handlers & Fail-Closed Production Guards

- **Structured Response & Error Envelope (`src/lib/backend/api-response.ts`, `src/lib/backend/errors.ts`):** All Phase 2 Route Handlers return `{ ok: true, data }` or `{ ok: false, error: { code, messageEn, messageMr, fieldErrors? } }` with zero stack traces, file paths, or internal error leaks.
- **Public Read Endpoints:**
  - `GET /api/public/programmes` — Returns configured programme summaries (`NOT_YET_OPEN`, `19` courses, `1,170` listed seats).
  - `GET /api/public/courses` & `GET /api/public/courses/[slug]` — Returns validated Excel course catalog and detail metadata without exposing synthetic application counts.
- **Fail-Closed Public Mutation / Tracking Endpoints:**
  - `POST /api/public/applications` — Enforces `PRODUCTION_DEFAULT_POLICY` and fails closed (`403 REGISTRATION_UNAVAILABLE`) until Phase 3/4 and departmental schedule confirmation.
  - `POST /api/public/applications/track` — Enforces `TrackingService` authorization boundary and fails closed (`403 UNAUTHORIZED_OPERATION`) until OTP/identity verification (`PD-06`) is approved.
- **Development-Guarded Admin Endpoints (`requireAuthenticatedAdminApi()`):**
  - `GET /api/admin/applications`, `GET /api/admin/reports`, `POST /api/admin/applications/[reference]/decision` — Strictly return `403 UNAUTHORIZED_OPERATION` in production mode, and in isolated local dev/test require a valid `smkc_admin_session` cookie, granular RBAC permission, department/programme scope, and (for `POST`) Same-Origin + `x-smkc-csrf-token` verification. Never trust client headers or query parameters for officer identity/authorization.
- **Phase 3 Authentication Endpoints (`/api/auth/*`):**
  - `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/session` — Fail closed (`503 UNRESOLVED_MANDATORY_POLICY`) in production mode; executable in isolated synthetic test/dev mode with Same-Origin/CSRF checks, rate limiting, and `HttpOnly` opaque session cookies.
