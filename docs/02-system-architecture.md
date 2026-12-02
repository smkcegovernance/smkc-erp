# 02 — System Architecture

**Document Status:** Approved Target Architecture (Phase 0 Skeleton Implemented)

---

## 1. Architectural Pattern: Modular Monolith

The system follows a **Modular Monolith** architecture inside a single Next.js App Router application (`smkc-e-participation`), keeping UI routes, API Route Handlers, business services, validation, data access repositories, configuration, and translations strictly layered.

```text
Browser (Public Citizen / Admin Official)
   │
   ▼
Next.js App Router Layer
├── src/app/(public)/        Public Portal (Server Components + minimal Client islands)
├── src/app/(admin)/         Admin Portal (Phase 1.7 Guarded Dashboard & Application Scrutiny UI Preview)
└── src/app/api/             API Route Handlers (/api/health active in Phase 0)
   │
   ▼
Validation & Auth Layers
├── src/validations/         Input & schema validation (server-enforced)
└── src/lib/auth/            Authentication, sessions, RBAC (Phase 3)
   │
   ▼
Business Logic / Service Layer
├── src/services/            Application submission, atomic cap rules, scrutiny workflows
└── src/modules/             Domain module boundaries (13 modules)
   │
   ▼
Data Access & Integration Layers (Server-Only)
├── src/repositories/        Abstracted repository interfaces (Mocks Phase 1 -> Oracle Phase 4)
├── src/lib/documents/       Private server-side file storage abstraction (Phase 2/3)
└── src/lib/db/              Server-only Oracle Database pool (Phase 4; placeholder in Phase 0)
```

---

## 2. Required Architectural Layers

1. **Public Portal (`src/app/(public)`, `src/components/public`, `src/components/forms`):** Citizen-facing SSR-first pages and minimal client form/switcher/navigation components.
2. **Admin Portal (`src/app/(admin)`, `src/components/admin`, `src/lib/admin`):** Development-only Admin UI preview (`/admin/login`, `/admin/dashboard`, `/admin/programmes`, `/admin/courses`, `/admin/applications`, `/admin/applications/[reference]`, deferred placeholders) guarded server-side by `isDevelopmentFormPreviewEnabled()`, backed by `AdminMockStateProvider` (shared in-memory session state resetting on reload; real auth & Oracle persistence deferred to Phase 2+).
3. **Common Navigation Aids (`src/components/common/GoToTop.tsx`, `src/components/common/BackNavigation.tsx`, `src/lib/navigation/safe-back-navigation.ts`):** Accessible, reduced-motion aware navigation utilities integrated cleanly into public and admin shells without duplicate floating instances or open redirects.
3. **API Layer (`src/app/api`):** Next.js Route Handlers exposing server endpoints without introducing Express or separate servers.
4. **Business Logic / Service Layer (`src/services`, `src/modules`):** Domain orchestration, eligibility checks, and server-side capacity rules.
5. **Data Access / Repository Layer (`src/repositories`):** Persistence boundary allowing Phase 1 mock repositories to transition cleanly to Phase 4 Oracle repositories.
6. **Validation Layer (`src/validations`):** Server-side request and form validation backed by strict TypeScript contracts.
7. **Authentication and Authorization Layer (`src/lib/auth`):** Admin authentication, session cookies, and RBAC (Phase 3).
8. **Document Management Layer (`src/lib/documents`):** Validated private document upload and restricted retrieval outside `public/`.
9. **Configuration Layer (`src/config`):** Programme/course configurations, validated Excel master data, and navigation definitions.
10. **Translation Layer (`src/translations`):** Symmetric Marathi (`mr`) and English (`en`) UI dictionaries with SSR-compatible locale resolution.
11. **Oracle Database Integration Layer (`src/lib/db`, `database/`):** Server-only Oracle connectivity using `import "server-only"`; inactive placeholder in Phase 0.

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
