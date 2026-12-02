# 10 — Development Roadmap

**Document Status:** Phase-Gated Execution Plan  
**Rule:** Progression to each subsequent phase requires explicit user review and approval.

---

## Phase 0 — Project Initialization & Architecture Setup *(Current Phase)*
- Inspect workspace and reference documents
- Initialize Next.js (App Router) + strict TypeScript + ESLint + CSS Modules
- Establish Modular Monolith folder structure
- Extract & independently validate all 19 Excel courses (1,170 seats, 96 criteria/notes)
- Set up bilingual (`mr` / `en`) configuration and minimal neutral initialization page
- Author project documentation (`docs/01`–`12`), `README.md`, `.env.example`, and `AGENTS.md`
- Verify dev server, production build, lint, typecheck, and dataset validation

## Phase 1 — Frontend Development *(Requires SMKC ERP UI Reference & Pending Confirmations)*
- Apply official SMKC ERP visual system (colors, typography, tables, forms, branding)
- Build Public Portal navigation (`Home`, `Apply Online`, `Track Application`, `Contact Us`, `MR/EN Switch`)
- Implement reusable dynamic programme/course pages (`[slug]`) and dynamic application form UI using non-PII mock data
- Implement mock submission confirmation and application tracking UI
- Implement non-production mock Admin Portal UI layouts (login, dashboard, review, mandatory rejection reason prompt)

## Phase 2 — Backend Development
- Implement Next.js Route Handlers, validation schemas, business services, and mock/repository layer
- Implement server-side course application limit enforcement and permanent closure rule
- Implement unique Application Number generation and accept/reject workflow with mandatory rejection reason & history
- Implement private server-side document upload handling outside `public/`

## Phase 3 — Authentication & Security
- Implement production-grade admin authentication, password hashing, and secure HTTP-only sessions
- Enforce Role-Based Access Control (RBAC) across Admin routes and APIs
- Add rate limiting, CSRF defenses, secure private document streaming, and audit logging

## Phase 4 — Oracle Database Integration
- Confirm SMKC Oracle version, runtime compatibility, and dev/test DB connectivity
- Finalize and deploy Oracle schema (`database/schema/`, `database/migrations/`)
- Implement server-only connection pool and atomic Oracle transactions for application capacity enforcement
- Replace mock repositories with Oracle repositories

## Phase 5 — Integration & Testing
- End-to-end integration testing, concurrency / limit-boundary testing, duplicate-prevention testing, security/authorization testing, bilingual & responsive QA

## Phase 6 — SMKC Deployment *(Requires Explicit Authorization)*
- Verify SMKC server Node.js runtime (`>=20.9.0`), Oracle connectivity, HTTPS/reverse proxy, backup/recovery, smoke testing, and departmental UAT
