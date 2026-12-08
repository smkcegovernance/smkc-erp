# 13 — Security Architecture (Phase 3)

**Document Status:** Phase 3 Implemented (Isolated Synthetic Test Mode) / Realigned at Phase 4A for External API + Oracle 12c  
**Important Scope Notice:** Formal OWASP compliance certification, VAPT completion, and municipal production deployment are **not** claimed in this phase. Under the Phase 4A architecture, Portal-layer security handles cookies/CSRF/headers/UX, while authoritative authentication persistence, RBAC/IDOR checks, and Oracle security execute on the separate External API Server (Phase 4B).

---

## 1. Authentication Provider Architecture (`src/services/auth.service.ts`)
- **`IAuthenticationProvider`:** Pluggable server-only interface supporting:
  1. `SYNTHETIC_TEST_PROVIDER`: Isolated test/local-dev credential verification (never active in `NODE_ENV=production`).
  2. `SMKC_STANDALONE_PENDING` / `SMKC_ERP_SSO_PENDING`: Production placeholders that **fail closed (`503 UNRESOLVED_MANDATORY_POLICY`)** until SMKC confirms identity provider architecture and Phase 4 Oracle persistence.
- **No Legacy 8-Char Truncation:** Passwords are never truncated to 8 characters and no ERP credentials are copied or queried.

## 2. Password Security (`src/lib/security/password.ts`)
- Uses native Node.js `crypto.argon2("argon2id", ...)` with:
  - Unique 16-byte cryptographic salt per hash (`crypto.randomBytes(16)`).
  - Baseline OWASP parameters (`memory: 19456` KiB, `passes: 2`, `parallelism: 1`, `tagLength: 32`).
  - Constant-time `crypto.timingSafeEqual` verification.
- Zero plaintext password storage, zero MD5/unsalted SHA, and zero password exposure in logs or API responses.

## 3. Session Security (`src/lib/security/session.ts`, `src/services/session.service.ts`)
- Cryptographically secure 32-byte opaque session tokens (`base64url`); only the `SHA-256` hex digest (`tokenDigestSha256`) is stored in `ISessionRepository`.
- Supports session creation, rotation (revoking prior token to prevent session fixation), idle timeout (`30 min` provisional default), absolute lifetime (`8 hr` provisional default), logout revocation, concurrent session limits, and automatic invalidation on `permissionVersion` or account status changes.
- Cookie settings: `HttpOnly: true`, `SameSite: "lax"`, `Path: "/"`, `Secure: true` in HTTPS/production (loopback HTTP allowed strictly in dev/test).
- **Production Note:** In-memory `ISessionRepository` is strictly for single-process testing and is **unsuitable for multi-instance production**.

## 4. Proposed RBAC & Scoped Authorization (`src/config/security-policy.config.ts`, `src/services/authorization.service.ts`)
- **Proposed (Non-Approved) Test Roles:** `SUPER_ADMIN`, `IT_ADMIN`, `DEPARTMENT_ADMIN`, `PROGRAMME_ADMIN`, `SCRUTINY_OFFICER`, `APPROVING_AUTHORITY`, `REPORT_VIEWER`, `AUDITOR` mapped via deny-by-default granular permissions (`dashboard:view`, `applications:view_documents`, `applications:accept`, `reports:view`, etc.).
- **Multi-Boundary Enforcement:** `AuthorizationService` checks authenticated session -> `ACTIVE` status -> explicit permission -> department scope -> programme scope -> record-level IDOR/BOLA (`authorizeApplicationRecordAccess`).

## 5. API, CSRF, Rate Limiting & Headers
- **CSRF & Origin (`src/lib/security/csrf.ts`):** State-changing endpoints enforce `assertSameOriginRequest()`, `assertCsrfTokenMatches()` (`x-smkc-csrf-token`), `Content-Type: application/json` (`415`), and max JSON byte bounds (`413`).
- **Rate Limiting (`src/lib/security/rate-limiter.ts`):** Sliding-window per-account and per-client limiter returning `429` + generic bilingual auth errors (`"Invalid User ID or password."`) without disclosing account existence. Does not trust arbitrary `X-Forwarded-For` headers without explicit trusted proxy configuration.
- **Security Headers (`src/proxy.ts`, `next.config.ts`):** Applies `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Content-Security-Policy` (without weakening production CSP for dev tooling), and HTTPS `Strict-Transport-Security` in production.

## 6. Citizen Verification & Document Security
- **Citizen Tracking (`src/services/applicant-verification.service.ts`):** Time-limited (`5 min`), attempt-bounded (`3`), single-use OTP challenge bound strictly to `applicationNumber` (`403` on cross-reference use or replay). Real SMS OTP remains disabled (`PD-06`, `PD-10`).
- **Document Security (`src/services/document-security.service.ts`):** Magic-byte signature verification (`%PDF-`, JPEG, PNG), path-traversal rejection, private storage outside `public/`, fail-closed `IMalwareScanner` quarantine check, and `applications:view_documents` permission check + `DOCUMENT_ACCESSED` audit event.

## 7. Phase 2 Security Review Findings & Mitigations
- Hardened `/api/admin/applications`, `/api/admin/reports`, and `/api/admin/applications/[reference]/decision` to require authenticated server session + granular RBAC permission + CSRF/Origin verification in dev test mode while failing closed (`403`) in production.
- Confirmed `ApplicationProcessingService` scopes idempotency inside serialized transaction boundaries and rejects payload conflicts (`DUPLICATE_IDEMPOTENCY_CONFLICT`) without leaking other applicants' receipts.
