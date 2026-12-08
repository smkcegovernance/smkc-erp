# 10 — Development Roadmap (Revised Architecture)

**Document Status:** Phase-Gated Execution Plan (Revised at Phase 4A)  
**Rule:** Progression to each subsequent phase requires explicit user review and approval.

---

## Completed Phases (Phase 0 – Phase 3)

- **Phase 0 — Project Initialization & Architecture Setup:** Next.js `16.4.6` App Router + strict TypeScript + ESLint + CSS Modules, Modular Monolith folder structure, 19-course Excel extraction/validation (`1,170` seats, `96` criteria/notes), bilingual `mr`/`en` configuration, baseline `docs/01`–`12`.
- **Phase 1 (1.1–1.7) — Frontend Portal, Admin Preview, Scrutiny & Navigation:** Official `725×725` SMKC logo, SMKC ERP red-and-gold design system, Public Portal (`/`, `/apply`, `/courses/[slug]`, `/apply/[slug]`, `/application/success`, `/track-application`), guarded Admin Portal (`/admin/login`, `/admin/dashboard`, `/admin/applications/[reference]`, etc.), `GoToTop`, `BackNavigation`, and confirmed `Alt + Shift + A` shortcut.
- **Phase 2 — Backend Development and Business Logic Architecture:** Server-only domain services, validation rules, capacity/idempotency/transaction logic, in-memory test adapter, and guarded Next.js Route Handlers (retained as reusable domain contracts/test mocks; superseded as direct production Oracle host).
- **Phase 3 — Authentication and Security Development:** Argon2id password hashing, SHA-256 opaque session tokens, deny-by-default RBAC + department/programme/record-level authorization, rate limiting, CSRF/Same-Origin guards, CSP & security headers, document magic-byte/quarantine checks, and citizen verification challenge boundaries.

---

## Revised Phase 4–6 Roadmap *(Supersedes Direct Next.js → Oracle Plan)*

> **Approved Architecture Change:** The SMKC e-Participation Next.js application will **NOT** connect directly to Oracle Database (`node-oracledb` inside Next.js is superseded). Authoritative Oracle 12c connectivity and transactions live in a separate **SMKC e-Participation API Server** accessed over HTTPS/JSON.

### Phase 4A — Architecture Change, Oracle 12c Database Design & External API Contract *(Current Phase)*
- Realign architecture, roadmap, Phase 2 business logic, and Phase 3 security boundaries across Browser/Portal, External API Server, and Oracle Database 12c.
- Prepare conservative Oracle 12c SQL package (`database/oracle12c/01`–`15` + master installer) with verified 19-course / 96-criteria / RBAC seed scripts.
- Author complete Data Dictionary, ER Diagram, Transaction Specifications, and versioned `/api/v1` External API Contract + API-to-Database Mapping.

### Phase 4B — External API Server Development & Oracle 12c Database Implementation
- Provision and verify SMKC Dev/Test Oracle 12c instance (`AL32UTF8` / `NVARCHAR2` Devanagari check) and execute `database/oracle12c/` scripts.
- Build the separate SMKC e-Participation API Server implementing `/api/v1` contracts, Oracle `FOR UPDATE` capacity locking, durable idempotency, Argon2id/session/RBAC persistence, private document storage, and audit logging.

### Phase 4C — Next.js Portal → External API Integration
- Configure authenticated server-to-API BFF/client adapters in the Next.js portal to consume `/api/v1` over HTTPS/JSON without holding Oracle credentials.
- Wire public registration/tracking and admin scrutiny/decision/reporting flows to the External API once departmental approvals (`PD-01`–`PD-18`) are granted.

### Phase 5 — End-to-End Integration, Security, Concurrency & UAT Testing
- End-to-end integration testing across Browser → Next.js Portal → External API → Oracle 12c.
- Real Oracle concurrency / last-slot contention testing, idempotency retry testing, security/RBAC penetration checks, bilingual & responsive QA, and departmental UAT.

### Phase 6 — SMKC Deployment / Go-Live *(Requires Explicit Authorization)*
- Verify target server Node.js runtime (`>=20.9.0`), separate API server hosting, Oracle 12c connectivity, HTTPS/reverse proxy, HSTS, backup/recovery, smoke testing, and SMKC go-live sign-off.
