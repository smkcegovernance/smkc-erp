# 16 — Versioned External API Contract (`/api/v1`) & API-to-Database Mapping

**Document Status:** Phase 4A Authoritative Specification (Implementation in Phase 4B)  
**Base Prefix:** `/api/v1` (Breaking changes require `/api/v2`; additive fields are backward compatible).

---

## 1. Standard Response & Error Envelope

**Success:**
```json
{ "ok": true, "data": { } }
```

**Error (Never exposes Oracle errors, SQL, schema names, connection strings, stack traces, or paths):**
```json
{
  "ok": false,
  "error": {
    "code": "CAPACITY_EXHAUSTED",
    "messageEn": "Application limit reached and registration is permanently closed.",
    "messageMr": "अर्ज मर्यादा पूर्ण झाल्याने नोंदणी कायमची बंद झाली आहे.",
    "fieldErrors": {},
    "correlationId": "uuid-v4"
  }
}
```

---

## 2. Complete `/api/v1` Endpoint & Database Mapping

| Method & Endpoint | Service Operation | Oracle Tables Read | Oracle Tables Written | Transaction | AuthZ / Security | Audit Event | Response DTO |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `GET /api/v1/programmes` | `ProgrammeService.listProgrammes` | `EP_PROGRAMMES`, `EP_DEPARTMENTS` | — | Read-only | Public | — | `ProgrammeRegistrationSummary[]` |
| `GET /api/v1/programmes/{programmeCode}` | `ProgrammeService.getProgrammeSummary` | `EP_PROGRAMMES`, `EP_COURSES` | — | Read-only | Public | — | `ProgrammeRegistrationSummary` |
| `GET /api/v1/programmes/{programmeCode}/courses` | `CourseService.listCoursesByProgramme` | `EP_COURSES`, `EP_PROGRAMMES` | — | Read-only | Public | — | `CourseSummary[]` |
| `GET /api/v1/courses/{slug}` | `CourseService.resolveCourse` | `EP_COURSES`, `EP_COURSE_CRITERIA`, `EP_DOCUMENT_REQUIREMENTS` | — | Read-only | Public | — | `CourseDetailViewModel` |
| `GET /api/v1/courses/{slug}/availability` | `CourseService.getRegistrationStatus` | `EP_COURSES`, `EP_COURSE_CAPACITY`, `EP_SYSTEM_POLICIES` | — | Read-only | Public (hides synthetic counts) | — | `{ isOpen, reasonCode }` |
| `POST /api/v1/applications` | `ApplicationProcessingService.submitApplication` | `EP_PROGRAMMES`, `EP_COURSES`, `EP_COURSE_CAPACITY` (`FOR UPDATE`), `EP_APPLICATION_IDEMPOTENCY` | `EP_APPLICATIONS`, `EP_APPLICANTS`, `EP_APPLICATION_ELIGIBILITY`, `EP_APPLICATION_DOCUMENTS`, `EP_APPLICATION_DECLARATIONS`, `EP_SCRUTINY_RECORDS`, `EP_ELIGIBILITY_VERIFICATIONS`, `EP_DOCUMENT_VERIFICATIONS`, `EP_APPLICATION_STATUS_HISTORY`, `EP_APPLICATION_IDEMPOTENCY`, `EP_COURSE_CAPACITY`, `EP_APPLICATION_AUDIT_LOGS` | **Atomic Tx + `FOR UPDATE`** | Policy gate, Same-Origin/BFF, Rate Limit | `APPLICATION_CREATED`, `REGISTRATION_CLOSED` | `PublicApplicationAcknowledgement` |
| `GET /api/v1/applications/{reference}/acknowledgement` | `AcknowledgementService.getAcknowledgementByReference` | `EP_APPLICATIONS`, `EP_APPLICANTS`, `EP_PROGRAMMES`, `EP_COURSES` | — | Read-only | Reference + submission/verified context | — | `PublicApplicationAcknowledgement` |
| `POST /api/v1/applications/track` | `TrackingService.trackApplication` | `EP_APPLICANT_VERIF_CHALLENGES`, `EP_APPLICATIONS`, `EP_COURSES`, `EP_APPLICATION_STATUS_HISTORY` | `EP_APPLICANT_VERIF_CHALLENGES` (`IS_CONSUMED=1` / attempts) | Atomic Tx on verify | **Mandatory Citizen Verification** (`PD-06`), Rate Limit | — | `PublicApplicationTrackingView` |
| `POST /api/v1/auth/login` | `AuthProvider.authenticate` | `EP_ADMIN_USERS`, `EP_LOGIN_ATTEMPTS`, `EP_ROLES`, `EP_ROLE_PERMISSIONS`, `EP_USER_ROLES`, `EP_USER_PROGRAMME_ACCESS` | `EP_LOGIN_ATTEMPTS`, `EP_AUTH_SESSIONS`, `EP_SECURITY_AUDIT_LOGS` | Atomic Tx | Argon2id, Rate Limit, Generic Error | `AUTH_LOGIN_SUCCESS` / `FAILED` / `RATE_LIMITED` | `{ authenticated, user, csrfToken }` |
| `POST /api/v1/auth/logout` | `SessionService.revokeSession` | `EP_AUTH_SESSIONS` | `EP_AUTH_SESSIONS`, `EP_SECURITY_AUDIT_LOGS` | Atomic Tx | Valid session + CSRF | `SESSION_LOGOUT` | `{ authenticated: false }` |
| `GET /api/v1/auth/session` | `SessionService.resolveSession` | `EP_AUTH_SESSIONS`, `EP_ADMIN_USERS`, `EP_USER_ROLES`, `EP_ROLE_PERMISSIONS`, `EP_USER_PROGRAMME_ACCESS` | `EP_AUTH_SESSIONS` (`LAST_SEEN_AT`, `IDLE_EXPIRES_AT`) | Atomic Tx | Valid opaque session | `SESSION_EXPIRED` / `REVOKED` | `{ authenticated, user }` |
| `GET /api/v1/admin/dashboard` | `ReportingService.getProgrammeReportingSummary` | `VW_EP_PROGRAMME_REPORTING`, `VW_EP_COURSE_REPORTING` | — | Read-only | `dashboard:view` + Programme Scope | — | `AdminDashboardMetrics` |
| `GET /api/v1/admin/applications` | `AdminApplicationQueryService` | `EP_APPLICATIONS`, `EP_COURSES`, `EP_APPLICANTS` | — | Read-only | `applications:view` + Dept/Prog Scope | — | `PaginatedResult` |
| `GET /api/v1/admin/applications/{reference}` | `ScrutinyService.getScrutinyRecord` | `EP_APPLICATIONS`, `EP_APPLICANTS`, `EP_APPLICATION_ELIGIBILITY`, `EP_APPLICATION_DOCUMENTS`, `EP_SCRUTINY_RECORDS`, `EP_ELIGIBILITY_VERIFICATIONS`, `EP_DOCUMENT_VERIFICATIONS`, `EP_APPLICATION_STATUS_HISTORY`, `EP_APPLICATION_DECISIONS` | — | Read-only | `applications:view` + Record Scope | — | `ScrutinyRecord` |
| `POST /api/v1/admin/applications/{reference}/start-scrutiny` | `ScrutinyService.startScrutiny` | `EP_APPLICATIONS` (`FOR UPDATE`) | `EP_APPLICATIONS`, `EP_SCRUTINY_RECORDS`, `EP_APPLICATION_STATUS_HISTORY`, `EP_APPLICATION_AUDIT_LOGS` | **Atomic Tx** | `scrutiny:start` + Dept/Prog Scope + CSRF | `SCRUTINY_STARTED` | `ScrutinyRecord` |
| `PUT /api/v1/admin/applications/{reference}/eligibility/{criterion}` | `ScrutinyService.updateCriterionVerification` | `EP_APPLICATIONS`, `EP_ELIGIBILITY_VERIFICATIONS`, `EP_COURSE_CRITERIA` | `EP_ELIGIBILITY_VERIFICATIONS`, `EP_APPLICATION_AUDIT_LOGS` | **Atomic Tx** | `scrutiny:verify_eligibility` + Non-Finalized + CSRF | `ELIGIBILITY_VERIFIED` | `ScrutinyRecord` |
| `PUT /api/v1/admin/applications/{reference}/documents/{document}` | `ScrutinyService.updateDocumentVerification` | `EP_APPLICATIONS`, `EP_DOCUMENT_VERIFICATIONS`, `EP_DOCUMENT_REQUIREMENTS` | `EP_DOCUMENT_VERIFICATIONS`, `EP_APPLICATION_AUDIT_LOGS` | **Atomic Tx** | `scrutiny:verify_documents` + Non-Finalized + CSRF | `DOCUMENT_VERIFIED` | `ScrutinyRecord` |
| `POST /api/v1/admin/applications/{reference}/accept` | `DecisionService.acceptApplication` | `EP_APPLICATIONS` (`FOR UPDATE`), `EP_COURSE_CAPACITY` (`FOR UPDATE`) | `EP_APPLICATIONS`, `EP_SCRUTINY_RECORDS`, `EP_COURSE_CAPACITY`, `EP_APPLICATION_DECISIONS`, `EP_APPLICATION_STATUS_HISTORY`, `EP_APPLICATION_AUDIT_LOGS` | **Atomic Tx** | `applications:accept` + Dept/Prog Scope + CSRF | `APPLICATION_ACCEPTED` | `ApplicationDecisionRecord` |
| `POST /api/v1/admin/applications/{reference}/reject` | `DecisionService.rejectApplication` | `EP_APPLICATIONS` (`FOR UPDATE`), `EP_COURSE_CAPACITY` (`FOR UPDATE`) | `EP_APPLICATIONS`, `EP_SCRUTINY_RECORDS`, `EP_COURSE_CAPACITY` (no received decrement), `EP_APPLICATION_DECISIONS`, `EP_APPLICATION_STATUS_HISTORY`, `EP_APPLICATION_AUDIT_LOGS` | **Atomic Tx** | `applications:reject` + Non-empty `rejectionReason` (`BR-08`) + CSRF | `APPLICATION_REJECTED` | `ApplicationDecisionRecord` |
| `GET /api/v1/admin/reports/programme` | `ReportingService.getProgrammeReportingSummary` | `VW_EP_PROGRAMME_REPORTING` | — | Read-only | `reports:view` + Programme Scope | — | `ProgrammeReportingSummary` |
| `GET /api/v1/admin/reports/courses` | `ReportingService.getProgrammeReportingSummary` | `VW_EP_COURSE_REPORTING` | — | Read-only | `reports:view` + Programme Scope | — | `CourseReportingRow[]` |
