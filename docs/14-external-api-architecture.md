# 14 — External API Architecture & Phase 2–3 Realignment

**Document Status:** Phase 4A Approved Target Architecture  
**Communication Flow:** `Citizen/Admin Browser` → `SMKC e-Participation Next.js Portal` → `HTTPS/JSON (/api/v1)` → `Separate SMKC e-Participation API Server` → `Oracle Database 12c`

---

## 1. Responsibility Boundaries

| Layer | Authoritative Responsibilities | Explicit Prohibitions |
| --- | --- | --- |
| **Next.js Portal** | SSR/RSC UI, bilingual `mr`/`en` presentation, UX validation, BFF/API proxy calls over HTTPS/JSON, portal CSRF/headers, session cookie presentation, error/receipt/tracking/admin UI | **Never** connects directly to Oracle (`node-oracledb` excluded), **never** holds DB credentials, **never** authoritative for capacity/decisions/authz |
| **External API Server (`/api/v1`)** | Oracle 12c connectivity, parameterized SQL, authoritative validation, `FOR UPDATE` capacity locking, durable idempotency, numbering, scrutiny, decisions, RBAC/scope authz, rate limiting, audit logs, private document quarantine/scan/storage | **Never** accepts SQL fragments, table/column names, or untrusted client `actorId`/`role` headers |
| **Oracle Database 12c** | Durable master/application/scrutiny/security/audit persistence, PK/FK/UNIQUE/CHECK constraints, row locking, sequences | **Never** shares schemas or credentials with SMKC ERP or Next.js frontend |

---

## 2. Phase 2 Business Logic Realignment Matrix

| Phase 2 Module / File | Phase 4A–4C Disposition |
| --- | --- |
| `src/types/backend.ts`, `src/types/programme.ts`, `course.ts`, `application-status.ts`, `scrutiny.ts` | **Reusable Contract / DTOs** shared between Portal and External API |
| `src/config/courses.ts`, `programme.config.ts`, `application-status.config.ts`, `scrutiny.config.ts`, `document-requirements.ts` | **Reusable Master Config**; authoritative DB master seeded in `EP_*` tables for Phase 4B |
| `src/validations/application-form.ts`, `src/validations/backend-application.ts` | UX validation stays in Portal; authoritative server validation executes in External API |
| `src/services/*.service.ts` (12 domain services) | **Business Rule Reference** for Phase 4B External API Server; retained in Portal for isolated unit tests |
| `src/repositories/in-memory/in-memory-store.ts` | **Test/Dev Adapter Only** (retires from production path after Phase 4C API integration) |
| `src/lib/db/oracle.placeholder.ts` | **Superseded** as direct Next.js Oracle pool; reports `connected: false` |

---

## 3. Phase 3 Security Realignment Matrix

| Control Area | Browser / Next.js Portal | External API Server | Oracle Database 12c |
| --- | --- | --- | --- |
| **Authentication & Sessions** | `HttpOnly`, `SameSite=Lax`, `Secure` session cookie presentation; no secrets in `localStorage` | Argon2id verification, opaque token issuance/rotation, idle/absolute expiry, rate limiting | `EP_ADMIN_USERS`, `EP_AUTH_SESSIONS`, `EP_LOGIN_ATTEMPTS` |
| **Authorization (RBAC/IDOR)** | Hide unauthorized UI actions only for UX | **Authoritative** deny-by-default permission + department + programme + record checks | `EP_ROLES`, `EP_PERMISSIONS`, `EP_ROLE_PERMISSIONS`, `EP_USER_PROGRAMME_ACCESS` |
| **CSRF, CORS & Headers** | Same-Origin checks, CSP, `X-Frame-Options: DENY`, `nosniff`, HSTS | Strict portal-origin allowlist (no wildcard CORS + credentials), BFF service auth/HMAC or bearer | N/A |
| **Citizen Tracking** | Tracking UI + reference/OTP input | `IApplicantVerificationProvider` challenge TTL, 3-attempt limit, replay lock | `EP_APPLICANT_VERIF_CHALLENGES` |
| **Document Security** | Upload initiation & MIME/size UX hint | Quarantine → magic-byte signature check → malware scan → private storage → authorized stream | `EP_APPLICATION_DOCUMENTS` (metadata, SHA-256, scan state; **no large BLOBs**) |
| **Audit Trails** | Zero PII diagnostic logs | Server-generated actor/correlation audit emission | Append-only `EP_APPLICATION_AUDIT_LOGS`, `EP_SECURITY_AUDIT_LOGS` |

---

## 4. Portal-to-API Authentication & Network Security

- **Citizen Operations:** Public catalogue endpoints (`GET /api/v1/programmes`, `/courses`) are unauthenticated read-only; submission and tracking require portal-to-API BFF forwarding, rate limiting, and (for tracking) verified reference-bound applicant challenge (`PD-06`).
- **Administrative Operations:** Portal BFF forwards authenticated officer session/opaque bearer token over mutual/service-authenticated HTTPS to `/api/v1/admin/*` without trusting client-supplied `x-admin-role` or `x-officer-id` headers.
- **Document Flow:** `Upload → Quarantine → Magic-Byte & Size Validation → Malware Scan → Private Storage Outside public/ → Oracle Metadata (EP_APPLICATION_DOCUMENTS) → Authorized Streaming Retrieval`.

---

## 5. Phase 4B External API Server Project (`services/smkc-api-server/`)
- **Location & Independence:** Created in `services/smkc-api-server/` as an independently deployable Node.js (`>=20.9.0`) + strict TypeScript REST service using official `oracledb` (`^6.7.2`), keeping the Next.js portal (`src/`) completely decoupled from Oracle.
- **209 Document Requirement Rows Rationale:** `13_document_requirement_seed.sql` contains `209` rows (`19 courses × 11 per-course requirements`), representing intentional per-course requirement expansion tailored to each course's educational standard and `आवश्यक`/`अपेक्षित` classification rather than accidental duplication.
- **Oracle Execution Status:** `OraclePoolManager` and `OracleApiRepositories` are implemented with parameterized bind variables and `FOR UPDATE WAIT 5` row locks; live execution against Oracle 12c remains pending Dev/Test database access (`PD-18`).
