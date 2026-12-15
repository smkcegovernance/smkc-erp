# 11 — Development Progress

**Last Updated:** 2026-12-08  
**Current Phase:** Phase 4B — External API Server Development + Oracle 12c Implementation (Pending Oracle Environment Verification)

---

## Phase 0 through Phase 1.6 Checklists (Completed & Preserved)

| Phase | Summary | Status |
| --- | --- | --- |
| Phase 0 | Workspace setup, Next.js `16.4.6` + strict TS, Modular Monolith, Excel 19-course validation, bilingual skeleton, `docs/01`–`12`, `AGENTS.md` | Completed |
| Phase 1.1 | Unmodified `725×725` official logo, SMKC ERP red-and-gold design tokens (`tokens.css`), reusable UI & admin shell boundaries, `PublicHeader`/`PublicNav`/`PublicFooter` | Completed |
| Phase 1.2 | Public homepage overview & stats (`19` courses, `1,170` listed seats, `30–45` days), 19-course searchable/filterable catalogue, shared `/apply` view | Completed |
| Phase 1.3 | Reusable dynamic course detail pages (`/courses/[slug]`), all 96 criteria/notes verbatim, Driving legal note callout, preliminary document framework, Phase 1.2 `<dd>` CSS fix | Completed |
| Phase 1.4 | Guarded `/apply/[slug]` six-step dynamic form prototype, criterion-linked questions, mock fixture attachment simulation, provisional declaration, read-only preview, prod build gate | Completed |
| Phase 1.5 | Synthetic acknowledgement receipt (`/application/success`), A4 print styling, dev application tracking portal (`/track-application`) across 4 canonical statuses, prod build gate | Completed |
| Phase 1.6 | Guarded Admin Login/Dashboard, Programme Master, 19-Course Master, filterable/sortable/paginated Applications Directory, deferred placeholders, receipt cross-course link fix, prod build gate | Completed |

---

## Phase 1.7 Checklist (Admin Application Scrutiny, Mock Decision Workflow & Common Navigation)

| Task | Status | Notes / Artifacts |
| --- | --- | --- |
| Scrutiny types, verification master & pure rules | Completed | `src/types/scrutiny.ts`, `src/config/scrutiny.config.ts` (`PENDING`/`VERIFIED`/`DISCREPANCY`/`NOT_APPLICABLE`), `src/lib/admin/scrutiny-logic.ts`, `src/lib/admin/scrutiny-data.ts` |
| Shared synthetic fixture extension | Completed | `SYNTHETIC_SCRUTINY_DETAILS_BY_REF` in `src/mocks/application-fixtures.ts` (`DEMO-SMKC-2026-000001..000004`, masked non-PII, course criteria & attachment metadata, preserved counts `4` & capacity `1,170`) |
| 10-section scrutiny route & UI | Completed | `/admin/applications/[reference]` + `not-found.tsx`, `AdminApplicationDetail`, `ApplicantInformationPanel`, `EligibilityVerificationPanel` (Driving legal note separated), `DocumentVerificationPanel`, watermarked `MockDocumentPreview`, `ScrutinySummary` |
| Mock Accept / Reject workflow & session sync | Completed | `AdminMockStateProvider` (in-memory only), `ApplicationDecisionPanel`, `DecisionConfirmationDialog`, `RejectionReasonForm` (non-whitespace `BR-08`), `ApplicationDecisionHistory`, **Reset Demonstration** |
| Common GoToTop & BackNavigation | Completed | `GoToTop.tsx` (`वर जा` / `Go to Top`, `>= 320px`, reduced motion, print hidden, single mount per portal), `BackNavigation.tsx` & `safe-back-navigation.ts` (validated internal fallbacks, filter/pagination/scroll restoration) |
| Admin keyboard shortcut (`Alt + Shift + A`) | Completed | `src/config/keyboard-shortcuts.config.ts`, `AdminKeyboardShortcut.tsx` mounted once in `PublicLayout` (opens `/admin/login?lang=...` in new tab with `noopener,noreferrer`; ignores text entry, IME, open dialogs & repeated keydowns; zero visible public Admin UI) |
| Automated tests, docs & browser/prod QA | Completed | `tests/scrutiny-navigation.test.mjs`, `tests/keyboard-shortcut.test.mjs`, updated `AGENTS.md`, `README.md`, `docs/*`, verified `courses:validate`, `test`, `typecheck`, `lint`, `build`, isolated prod `next start`, browser QA & `review-artifacts/phase-1.7/` |

---

## Environment & Tooling Notes Observed

- Local Node.js `v24.12.0`, npm `11.6.2`; PowerShell executes via `npm.cmd`.
- Node's `node --test` emits a non-fatal `MODULE_TYPELESS_PACKAGE_JSON` notice when reparsing imported `.ts` files as ES modules; kept `package.json` cleanly unchanged rather than altering project-wide module resolution.
- Official MinGit `2.56.1.windows.1` installed locally under `%LOCALAPPDATA%\Programs\Git\cmd\git.exe` and added to User `Path` (already-running IDE/terminal sessions need a reload to pick up the updated `Path`; local Git repository initialized on `main` with no external remote configured or pushed).
- Physical browser print dialog output for `/application/success` remains verified through `@media print` CSS rules & inspection rather than physical hardware print spooling.
- **Next Gate:** Frontend Phase 1 (`1.1`–`1.7`) complete — await explicit user review, business rule sign-offs (`docs/12-pending-decisions.md`), and authorization before starting **Phase 2** backend / API / Oracle readiness work.

---

## Phase 2 Checklist (Backend Development and Business Logic Architecture)

| Task | Status | Notes / Artifacts |
| --- | --- | --- |
| Domain models, structured errors & policy config | Completed | `src/types/backend.ts`, `src/lib/backend/errors.ts`, `src/config/backend-policy.config.ts` (`PRODUCTION_DEFAULT_POLICY` fail-closed + `createSyntheticTestPolicy`) |
| Repository interfaces & in-memory transaction adapter | Completed | `src/repositories/interfaces.ts`, `src/repositories/in-memory/in-memory-store.ts` (snapshot rollback & serialized tx queue; Oracle Phase 4 deferred) |
| Server-side validation & domain services | Completed | `src/validations/backend-application.ts`, `src/services/*.service.ts` (12 services), `src/modules/backend-container.ts` (`import "server-only"`) |
| Typed Next.js API Route Handlers & prod guards | Completed | `src/lib/backend/api-response.ts`, `/api/public/programmes`, `/api/public/courses`, `/api/public/courses/[slug]`, `/api/public/applications`, `/api/public/applications/track`, `/api/admin/*` |
| Backend automated test suite & Phase 2 docs | Completed | `tests/backend-architecture.test.mjs`, `tests/helpers/register-backend-loader.mjs`, updated `README.md`, `docs/02`, `docs/03`, `docs/08`, `docs/09`, `docs/11` |
| **Next Gate (Phase 3)** | Completed | Proceeded to Phase 3 per authorization |

---

## Phase 3 Checklist (Authentication and Security Development)

| Task | Status | Notes / Artifacts |
| --- | --- | --- |
| Security models, RBAC matrix & env validation | Completed | `src/types/security.ts`, `src/config/security-policy.config.ts`, `src/lib/security/env.ts`, `docs/13-security-architecture.md` |
| Argon2id password hashing, opaque sessions, rate-limit & CSRF | Completed | `src/lib/security/password.ts` (native Node 24 Argon2id), `src/lib/security/session.ts`, `src/lib/security/rate-limiter.ts`, `src/lib/security/csrf.ts` |
| Auth provider, session lifecycle, RBAC & doc/OTP security | Completed | `src/services/auth.service.ts`, `src/services/session.service.ts`, `src/services/authorization.service.ts`, `src/services/applicant-verification.service.ts`, `src/services/document-security.service.ts`, `src/repositories/in-memory/in-memory-security-store.ts` |
| Security headers, hardened APIs & guarded login UI | Completed | `src/proxy.ts`, `next.config.ts`, `src/lib/auth/server-auth.ts`, `src/app/api/auth/*`, `src/app/api/admin/*`, `src/components/admin/AdminLoginForm.tsx`, `AdminWorkspaceShell.tsx` |
| Automated security tests, dependency audit & verification | Completed | `tests/security-architecture.test.mjs`, `npm audit` (`0` vulnerabilities), `courses:validate`, `test` (`59/59`), `typecheck`, `lint`, `build`, prod checks |
| **Next Gate (Phase 4)** | Completed | Revised to Phase 4A/4B/4C decoupled External API architecture |

---

## Phase 4A Checklist (Architecture Change, Oracle 12c Design & External API Contract)

| Task | Status | Notes / Artifacts |
| --- | --- | --- |
| Roadmap & architecture boundary realignment | Completed | `AGENTS.md`, `README.md`, `docs/02`, `docs/03`, `docs/08`, `docs/09`, `docs/10`, `docs/12`, `docs/13`, `src/lib/db/oracle.placeholder.ts`, `.env.example` (direct Next.js → Oracle superseded) |
| Ordered Oracle 12c SQL package (`01`–`15` + installer) | Completed | `database/oracle12c/` (`28` tables, `3` views, `16` sequences, non-destructive `install_all.sql`) |
| Verified Oracle 12c course, criteria & RBAC seeds | Completed | `scripts/generate-oracle12c-seeds.mjs` (`19` courses, `1,170` seats, `96` criteria/notes, `209` doc reqs, `8` proposed roles, `19` perms, `0` citizen rows) |
| External API `/api/v1`, Data Dictionary, ER & Tx specs | Completed | `docs/14-external-api-architecture.md`, `docs/15-oracle12c-data-dictionary-er.md`, `docs/16-external-api-v1-contract.md` |
| Contract validation tests & regression checks | Completed | `tests/phase4a-oracle-contract.test.mjs`, `courses:validate`, `test`, `typecheck`, `lint`, `build`, `npm audit` |
| **Next Gate (Phase 4B)** | Completed | External API Server implemented (`services/smkc-api-server/`); Oracle execution pending Dev/Test instance |

---

## Phase 4B Checklist (External API Server & Oracle 12c Implementation)

| Task | Status | Notes / Artifacts |
| --- | --- | --- |
| Separate External API Server project | Completed | `services/smkc-api-server/` (`Node.js` + strict TypeScript + `oracledb` `^6.7.2`; Next.js portal untouched and free of `oracledb`) |
| Bounded Oracle 12c pool & parameterized repositories | Completed | `src/db/oracle-pool.ts`, `src/repositories/oracle/oracle-repositories.ts` (`FOR UPDATE WAIT 5`, bind params only, allowlisted sorting) |
| `/api/v1` services, HTTP router, CORS & security | Completed | `src/services/api-services.ts`, `src/http/router.ts`, `src/lib/security.ts` (Argon2id, opaque sessions, RBAC/scope, rate limits, correlation IDs) |
| API & concurrency test suite (synthetic adapter) | Completed | `services/smkc-api-server/tests/api-server.test.ts` (`3/3` HTTP suites passed: race, idempotency, rollback, RBAC, concurrent decisions) |
| Oracle 12c Dev/Test DDL install & Unicode round-trip | Pending Env Access | No Oracle 12c Dev/Test instance configured in environment yet (`209` doc req rows verified as `19 courses × 11 per-course docs`) |
| Phase 4B-R (Review, Stabilization & Admin → Citizen Portal) | Completed | Verified Oracle DDL vs repository object-name consistency (`30` tables, `3` views, `16` sequences, `0` mismatches) & `209` unique doc req rows; added schema-drift & `Citizen Portal` (`नागरिक पोर्टल`) tests; added header `Citizen Portal` new-tab link (`/?lang=<locale>`, `noopener noreferrer`); updated `AGENTS.md` permanent self-review rule; live Oracle execution remains pending Dev/Test Oracle access |
| **Next Gate (Phase 4C)** | Completed | **Phase 4C — Next.js Portal → External API Integration** completed and verified (`SMKC_PORTAL_DATA_MODE=mock|external-api`, BFF `/api/bff/*`, `69/69` portal tests, `3/3` API server tests, live E2E Browser QA passed) |

---

## Phase 4C Checklist (Next.js Portal → External API Integration)

| Task | Status | Notes / Artifacts |
| --- | --- | --- |
| Centralized Portal BFF API Client & Errors | Completed | `src/lib/api/config.ts`, `src/lib/api/errors.ts`, `src/lib/api/client.ts`, `src/lib/api/public-api.ts`, `src/lib/api/auth-api.ts`, `src/lib/api/admin-api.ts`, `src/lib/api/admin-mapper.ts`, `src/lib/api/bff-helpers.ts` (`server-only`, timeout, `x-correlation-id`, zero silent mock fallback) |
| Portal BFF Route Handlers (`/api/bff/*`) | Completed | Public (`applications`, `acknowledgement`, `track/challenge`, `track`), Auth (`login`, `logout`, `session` with `HttpOnly` `smkc_ext_api_session`), Admin (`dashboard`, `applications`, `[reference]`, `start-scrutiny`, `eligibility`, `documents`, `accept`, `reject`, `reports`) |
| Public & Admin Portal Integration | Completed | Live programme/course availability, idempotent submission, OTP tracking, authenticated admin session, scrutiny/accept/reject workflow, and course reports; bilingual Marathi/English UI & `ApiServiceUnavailableNotice` |
| External API Server Dev Adapter Support | Completed | `services/smkc-api-server/src/server.ts` & `src/http/router.ts` (`InMemoryApiRepositories` when Oracle unconfigured in synthetic dev mode + `POST /api/v1/applications/track/challenge`) |
| Integration Tests & Live E2E Browser QA | Completed | `tests/phase4c-api-integration.test.mjs` (`69/69` portal tests, `3/3` API server tests), `courses:validate`, `typecheck`, `lint`, `build`, and live E2E Browser QA across desktop & mobile (`390x844`) |
| Documentation | Completed | `docs/17-portal-api-integration.md`, `docs/11-development-progress.md`, `.env.example` |
| **Next Gate (Phase 5)** | Completed (Track A) | **Phase 5 — E2E Integration, Security, Concurrency & UAT Testing** Track A completed (`73/73` portal tests, `3/3` API server tests, live E2E Browser QA); Track B (live Oracle 12c) pending Dev/Test Oracle access |

---

## Phase 5 Checklist (E2E Integration, Security, Concurrency & UAT Testing)

| Task | Status | Notes / Artifacts |
| --- | --- | --- |
| Concurrency, Idempotency & Security Suite | Completed | `tests/phase5-e2e-security-concurrency.test.mjs` (`73/73` portal tests: final-slot race, idempotency replay/conflict, concurrent Accept+Reject, RBAC, SQLi-style input, OTP attempt limit, capacity preservation) |
| UAT Plan, Checklist, Defect Register & Readiness | Completed | `docs/18-phase5-uat-plan.md`, `docs/19-uat-checklist.md`, `docs/20-phase5-defect-register.md`, `docs/21-production-readiness-checklist.md` |
| Track B (Live Oracle 12c Validation) | Pending Env Access | Prepared (`15_verification.sql`, Marathi `AL32UTF8` round-trip, `FOR UPDATE WAIT 5`); awaiting authorized SMKC Dev/Test Oracle 12c instance |
| `apismkc-1` (.NET 4.5) `/api/v1` Backend Integration | Completed (Dev/Oracle smoke-tested) | The existing `SmkcApi` host now serves the complete frontend `/api/v1` contract: public catalogue, transactional submission/idempotency, acknowledgement, OTP-bound tracking, admin login/session/RBAC, dashboard/reports, scrutiny, eligibility/document verification, accept and reject. WCWC contains 19 courses, 1,170 seats, 96 criteria/notes and 209 document requirements. Live synthetic lifecycle records were verified then removed; registration remains closed. |
| **Next Gate (Phase 6)** | Pending Approval | Await user review of Phase 5, Track B Oracle verification, and explicit Go-Live authorization before **Phase 6 — Deployment** |
