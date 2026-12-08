# 02 — System Architecture

**Document Status:** Approved Revised Architecture (Updated at Phase 4A)  
*(Supersedes earlier Phase 0–3 assumption of direct Next.js → Oracle Database connectivity via `node-oracledb`.)*

---

## 1. Architectural Pattern: Portal + Separate External API Server + Oracle 12c

```text
Browser (Public Citizen / Municipal Official)
   │  HTTPS (Cookies, CSRF, Security Headers)
   ▼
SMKC e-Participation Next.js Portal (Presentation + BFF / UX Layer)
├── src/app/(public)/        Public Portal (SSR-first + minimal Client islands)
├── src/app/(admin)/         Admin Portal (Dashboard, Scrutiny, Masters)
├── src/app/api/             Portal BFF / Phase 2–3 Dev-Test Route Handlers
├── src/validations/         UX & shared schema validation (non-authoritative)
├── src/services/ & modules/ Phase 2–3 domain contracts, policies & test mocks
└── src/lib/security/        Portal CSRF, headers, env & session presentation
   │
   │  HTTPS / JSON (/api/v1 — Versioned External API Contract)
   ▼
Separate SMKC e-Participation API Server (Authoritative Backend — Phase 4B)
├── Request validation & API auth / RBAC enforcement
├── Authoritative business services (capacity, idempotency, numbering, scrutiny)
├── Parameterized Oracle 12c repositories (SELECT ... FOR UPDATE)
└── Private document quarantine / malware scan / storage adapter
   │
   ▼
Oracle Database 12c (Authoritative Durable Persistence)
```

---

## 2. Required Architectural Layers

1. **Public Portal (`src/app/(public)`, `src/components/public`, `src/components/forms`):** Citizen-facing SSR-first pages and minimal client form/switcher/navigation components.
2. **Admin Portal (`src/app/(admin)`, `src/components/admin`, `src/lib/admin`):** Development-only Admin UI preview (`/admin/login`, `/admin/dashboard`, `/admin/programmes`, `/admin/courses`, `/admin/applications`, `/admin/applications/[reference]`, deferred placeholders) guarded server-side by `isDevelopmentFormPreviewEnabled()`, backed by `AdminMockStateProvider` (shared in-memory session state resetting on reload; real auth & Oracle persistence deferred to Phase 2+).
3. **Common Navigation Aids (`src/components/common/GoToTop.tsx`, `src/components/common/BackNavigation.tsx`, `src/lib/navigation/safe-back-navigation.ts`):** Accessible, reduced-motion aware navigation utilities integrated cleanly into public and admin shells without duplicate floating instances or open redirects.
3. **API / BFF Layer (`src/app/api`):** Next.js Route Handlers exposing Portal BFF endpoints and Phase 2–3 isolated dev/test routes; communicates with the separate External API Server (`/api/v1`) in Phase 4C+.
4. **Business Logic / Service Layer (`src/services`, `src/modules`):** Phase 2–3 domain contracts, policies, and test/dev mocks; authoritative production execution moves to the External API Server in Phase 4B.
5. **Data Access / Repository Layer (`src/repositories`):** Abstracted interfaces and in-memory test/dev adapters *(direct Next.js → Oracle repositories are superseded; Oracle repositories live in the External API Server)*.
6. **Validation Layer (`src/validations`):** UX and shared schema validation (authoritative server validation enforced by the External API Server).
7. **Authentication and Authorization Layer (`src/lib/auth`, `src/lib/security`):** Portal session presentation, CSRF/Origin guards, and security headers; authoritative officer/session persistence moves to External API + Oracle in Phase 4B.
8. **Document Management Layer (`src/lib/documents`, `src/services/document-security.service.ts`):** Client upload initiation and Phase 3 security contracts; authoritative quarantine/scan/private storage live behind the External API Server.
9. **Configuration Layer (`src/config`):** Programme/course configurations, validated Excel master data, and navigation definitions.
10. **Translation Layer (`src/translations`):** Symmetric Marathi (`mr`) and English (`en`) UI dictionaries with SSR-compatible locale resolution.
11. **Database Design & Oracle 12c Package (`database/oracle12c/`, `src/lib/db/oracle.placeholder.ts`):** Ordered Oracle 12c SQL specification for the External API Server (`node-oracledb` is **not** installed or used in Next.js).

---

## 3. Functional Modules (Architectural Foundation Only)

The directory structure and module boundaries prepare for 13 functional modules (none fully implemented in Phase 0):

1. Programme Management
2. Course Management
3. Applicant Management
4. Application Management
5. Dynamic Application Forms
6. Eligibility Management
7. Document Management
8. Application Capacity Management
9. Application Scrutiny
10. Application Tracking
11. Authentication and Authorization
12. Dashboard and Reporting
13. Audit Logging

---

## 4. Selected Technology Versions & Runtime Requirements

| Package / Runtime | Version | Compatibility Notes |
| --- | --- | --- |
| Node.js (Local Verified) | `v24.12.0` | Next.js `16.4.6` requires Node.js `>=20.9.0` |
| Next.js | `16.4.6` | App Router, Route Handlers, Server Components |
| React / React DOM | `19.3.1` | Peer-compatible with Next.js `16.4.6` |
| TypeScript | `^5.9.3` | Compatible with `typescript-eslint` (`<6.0.0`) & Next.js `16.4.6` |
| ESLint / `eslint-config-next` | `^9.39.5` / `16.4.6` | ESLint 9.x required by `eslint-plugin-react@7.37.0` |
| `server-only` | `0.0.1` | Enforces compile-time protection of server-only modules |

> **Deployment Runtime Warning:** Existing SMKC servers may run an older Node.js version or Windows/Linux environment. Confirm target server Node.js (`>=20.9.0`) and Oracle client requirements before Phase 4–6.

---

## 5. Phase 2 Backend Service & Repository Architecture (Implemented)

- **Strict Server-Only Boundary:** All Phase 2 backend services (`src/services/*.ts`), repository interfaces/adapters (`src/repositories/**`), server validation (`src/validations/backend-application.ts`), policy configuration (`src/config/backend-policy.config.ts`), API response helpers (`src/lib/backend/api-response.ts`), and module container (`src/modules/backend-container.ts`) enforce `import "server-only"` so server logic cannot leak into client bundles.
- **Domain Services (`src/services/`):** `programme.service.ts`, `course.service.ts`, `capacity.service.ts`, `reference-number.service.ts`, `document.service.ts`, `audit.service.ts`, `application-processing.service.ts`, `acknowledgement.service.ts`, `tracking.service.ts`, `scrutiny.service.ts`, `decision.service.ts`, and `reporting.service.ts`.
- **Repository & Transaction Abstraction (`src/repositories/`):** `interfaces.ts` defines clean Oracle-ready contracts (`IProgrammeRepository`, `ICourseRepository`, `ICapacityRepository`, `IApplicationRepository`, `IEligibilityResponseRepository`, `IDocumentMetadataRepository`, `IScrutinyRepository`, `IDecisionRepository`, `IAuditRepository`, `IReferenceSequenceRepository`, `IIdempotencyRepository`, and `ITransactionManager`).
- **Isolated In-Memory Test Adapter (`src/repositories/in-memory/in-memory-store.ts`):** Provides snapshot-restore rollback and serialized transaction execution for automated tests only. Actual Oracle row locking (`SELECT ... FOR UPDATE`), isolation, and durability belong strictly to Phase 4.
