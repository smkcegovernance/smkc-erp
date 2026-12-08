# 15 — Oracle 12c Data Dictionary, ER Diagram & Transaction Specifications

**Document Status:** Phase 4A Database Specification (Synchronized with `database/oracle12c/*.sql`)  
**Compatibility:** Conservative Oracle 12c SQL (`NUMBER`, `VARCHAR2`, `NVARCHAR2`, `DATE`, `TIMESTAMP(6)`, explicit `CREATE SEQUENCE`).

---

## 1. Entity-Relationship Diagram

```mermaid
erDiagram
  EP_DEPARTMENTS ||--o{ EP_PROGRAMMES : owns
  EP_PROGRAMMES ||--o{ EP_COURSES : contains
  EP_COURSES ||--|| EP_COURSE_CAPACITY : tracks
  EP_COURSES ||--o{ EP_COURSE_CRITERIA : defines
  EP_COURSES ||--o{ EP_DOCUMENT_REQUIREMENTS : requires

  EP_PROGRAMMES ||--o{ EP_APPLICATIONS : receives
  EP_COURSES ||--o{ EP_APPLICATIONS : targets
  EP_APPLICATIONS ||--|| EP_APPLICANTS : belongs_to
  EP_APPLICATIONS ||--o{ EP_APPLICATION_ELIGIBILITY : records
  EP_COURSE_CRITERIA ||--o{ EP_APPLICATION_ELIGIBILITY : answered_by
  EP_APPLICATIONS ||--o{ EP_APPLICATION_DOCUMENTS : attaches
  EP_DOCUMENT_REQUIREMENTS ||--o{ EP_APPLICATION_DOCUMENTS : satisfies
  EP_APPLICATIONS ||--|| EP_APPLICATION_DECLARATIONS : confirms
  EP_APPLICATIONS ||--o{ EP_APPLICATION_STATUS_HISTORY : logs
  EP_APPLICATIONS ||--o| EP_APPLICATION_IDEMPOTENCY : deduplicates

  EP_APPLICATIONS ||--|| EP_SCRUTINY_RECORDS : reviewed_in
  EP_APPLICATIONS ||--o{ EP_ELIGIBILITY_VERIFICATIONS : verifies
  EP_APPLICATIONS ||--o{ EP_DOCUMENT_VERIFICATIONS : verifies_docs
  EP_APPLICATIONS ||--o| EP_APPLICATION_DECISIONS : finalized_by

  EP_DEPARTMENTS ||--o{ EP_ADMIN_USERS : employs
  EP_ADMIN_USERS ||--o{ EP_USER_ROLES : holds
  EP_ROLES ||--o{ EP_ROLE_PERMISSIONS : grants
  EP_PERMISSIONS ||--o{ EP_ROLE_PERMISSIONS : mapped_to
  EP_ADMIN_USERS ||--o{ EP_USER_PROGRAMME_ACCESS : scoped_to
  EP_ADMIN_USERS ||--o{ EP_AUTH_SESSIONS : authenticates
```

---

## 2. Complete Data Dictionary (26 Tables)

| Table | Purpose | Primary Key | Key Foreign / Unique Constraints | Sensitive Data / Service Owner |
| --- | --- | --- | --- | --- |
| `EP_SCHEMA_VERSIONS` | Schema version registry | `VERSION_CODE` | — | Non-PII / DB Ops |
| `EP_DEPARTMENTS` | Municipal departments (`WCD`) | `DEPARTMENT_CODE` | — | Non-PII / Master |
| `EP_PROGRAMMES` | Programmes & registration state | `PROGRAMME_CODE` | `UQ(SLUG)`, `FK(DEPARTMENT_CODE)` | Non-PII / Programme Service |
| `EP_COURSES` | 19 validated courses | `COURSE_ID` | `UQ(COURSE_CODE)`, `UQ(PROGRAMME_CODE, SLUG)`, `UQ(PROGRAMME_CODE, SR_NO)` | Non-PII / Course Service |
| `EP_COURSE_CRITERIA` | 96 Marathi criteria & notes | `CRITERION_ID` | `UQ(COURSE_ID, DISPLAY_ORDER)`, `FK(COURSE_ID)` | Non-PII / Course Service |
| `EP_DOCUMENT_REQUIREMENTS` | Per-course doc checklist | `DOC_REQUIREMENT_ID` | `UQ(COURSE_ID, DOCUMENT_CODE)`, `FK(COURSE_ID)` | Non-PII / Document Service |
| `EP_SYSTEM_POLICIES` | Pending decisions `PD-01`–`PD-18` | `POLICY_KEY` | — | Config / Policy Registry |
| `EP_COURSE_CAPACITY` | Limits, received counts, closure | `COURSE_ID` | `FK(COURSE_ID)`, `FK(PROGRAMME_CODE)`, `CK(RECEIVED <= LIMIT)` | Non-PII / Capacity Service |
| `EP_APPLICATIONS` | Core application header & status | `APPLICATION_ID` | `UQ(APPLICATION_NUMBER)`, `FK(PROGRAMME_CODE, COURSE_ID)` | Restricted / Application Service |
| `EP_APPLICANTS` | Citizen applicant fields | `APPLICANT_ID` | `UQ(APPLICATION_ID)`, `FK(APPLICATION_ID)` | **PII** / Application Service |
| `EP_APPLICATION_ELIGIBILITY` | Criterion-linked responses | `RESPONSE_ID` | `UQ(APPLICATION_ID, CRITERION_ID)` | Restricted / Application Service |
| `EP_APPLICATION_DOCUMENTS` | Private doc metadata & scan state | `APP_DOCUMENT_ID` | `UQ(APPLICATION_ID, DOC_REQUIREMENT_ID)`, `UQ(STORAGE_OBJECT_ID)` | **PII Metadata** / Document Service |
| `EP_APPLICATION_DECLARATIONS` | Provisional undertaking record | `DECLARATION_ID` | `UQ(APPLICATION_ID)`, `CK(DECLARATION_ACCEPTED=1)` | Non-PII / Application Service |
| `EP_APPLICATION_STATUS_HISTORY` | Append-only status transitions | `HISTORY_ID` | `FK(APPLICATION_ID)` | Restricted / Application & Decision |
| `EP_APPLICATION_IDEMPOTENCY` | Durable submission idempotency | `IDEMPOTENCY_KEY` | `FK(APPLICATION_ID)`, `FK(COURSE_ID)` | Technical Key / Application Service |
| `EP_SCRUTINY_RECORDS` | Scrutiny assignment & lock flag | `SCRUTINY_ID` | `UQ(APPLICATION_ID)`, `FK(ASSIGNED_OFFICER_USER_ID)` | Internal / Scrutiny Service |
| `EP_ELIGIBILITY_VERIFICATIONS` | Per-criterion officer marks | `VERIFICATION_ID` | `UQ(APPLICATION_ID, CRITERION_ID)` | Internal / Scrutiny Service |
| `EP_DOCUMENT_VERIFICATIONS` | Per-document officer marks | `VERIFICATION_ID` | `UQ(APPLICATION_ID, DOC_REQUIREMENT_ID)` | Internal / Scrutiny Service |
| `EP_APPLICATION_DECISIONS` | Final Accept/Reject + `BR-08` reason | `DECISION_ID` | `UQ(APPLICATION_ID)`, `CK(REJECTED => REASON)` | Internal / Decision Service |
| `EP_ADMIN_USERS` | Officer accounts & Argon2id hashes | `USER_ID` | `UQ(USERNAME)`, `FK(DEPARTMENT_CODE)` | **Secret Hash** / Auth Service |
| `EP_ROLES` | Proposed RBAC roles | `ROLE_CODE` | — | Config / AuthZ Service |
| `EP_PERMISSIONS` | Granular permission codes | `PERMISSION_CODE` | — | Config / AuthZ Service |
| `EP_ROLE_PERMISSIONS` | Role-to-permission assignments | `(ROLE_CODE, PERMISSION_CODE)` | `FK(ROLE_CODE, PERMISSION_CODE)` | Config / AuthZ Service |
| `EP_USER_ROLES` | User-to-role assignments | `(USER_ID, ROLE_CODE)` | `FK(USER_ID, ROLE_CODE)` | Internal / AuthZ Service |
| `EP_USER_PROGRAMME_ACCESS` | Officer programme scope | `(USER_ID, PROGRAMME_CODE)` | `FK(USER_ID, PROGRAMME_CODE)` | Internal / AuthZ Service |
| `EP_AUTH_SESSIONS` | SHA-256 session digests & CSRF | `SESSION_ID` | `UQ(TOKEN_DIGEST_SHA256)`, `FK(USER_ID)` | **Secret Digest** / Session Service |
| `EP_LOGIN_ATTEMPTS` | Rate-limit & auth attempt log | `ATTEMPT_ID` | — | Security / Auth Service |
| `EP_APPLICANT_VERIF_CHALLENGES` | Reference-bound OTP challenges | `CHALLENGE_ID` | `IDX(APPLICATION_NUMBER, EXPIRES_AT)` | **Secret Digest** / Verification Service |
| `EP_APPLICATION_AUDIT_LOGS` | Append-only domain audit trail | `AUDIT_EVENT_ID` | `IDX(ENTITY_ID, OCCURRED_AT)` | Audit / Audit Service |
| `EP_SECURITY_AUDIT_LOGS` | Append-only security audit trail | `SEC_AUDIT_ID` | `IDX(OCCURRED_AT, EVENT_TYPE)` | Audit / Security Service |

*(Total: 28 tables across Master, Application, Scrutiny, Security, and Audit domains + 3 reporting views + 16 sequences.)*

---

## 3. Atomic Transaction Specifications (External API → Oracle 12c)

### A. Application Submission (`POST /api/v1/applications`)
1. Begin Oracle transaction (`READ COMMITTED` + row lock).
2. Check `EP_APPLICATION_IDEMPOTENCY` by `IDEMPOTENCY_KEY`: if found with same `PAYLOAD_SHA256`, return existing acknowledgement; if different hash, rollback and return `409 DUPLICATE_IDEMPOTENCY_CONFLICT`.
3. Execute `SELECT ... FROM EP_COURSE_CAPACITY WHERE COURSE_ID = :courseId FOR UPDATE`.
4. Reject with `409 CAPACITY_EXHAUSTED` if `IS_PERMANENTLY_CLOSED = 1` or `RECEIVED_COUNT >= APPROVED_APPLICATION_LIMIT`.
5. Allocate technical IDs via `SEQ_EP_APPLICATION_ID.NEXTVAL`, etc., and server-generated `APPLICATION_NUMBER`.
6. Insert `EP_APPLICATIONS`, `EP_APPLICANTS`, `EP_APPLICATION_ELIGIBILITY`, `EP_APPLICATION_DOCUMENTS`, `EP_APPLICATION_DECLARATIONS`, initial `EP_SCRUTINY_RECORDS` / `EP_ELIGIBILITY_VERIFICATIONS` / `EP_DOCUMENT_VERIFICATIONS`, `EP_APPLICATION_STATUS_HISTORY` (`SUBMITTED`), `EP_APPLICATION_IDEMPOTENCY`, and `EP_APPLICATION_AUDIT_LOGS`.
7. Update `EP_COURSE_CAPACITY`: `RECEIVED_COUNT = RECEIVED_COUNT + 1`, `PENDING_SCRUTINY_COUNT = PENDING_SCRUTINY_COUNT + 1`, and set `IS_PERMANENTLY_CLOSED = 1` if limit reached.
8. `COMMIT` atomically; return `201 Created` acknowledgement only after commit. Any failure executes `ROLLBACK` without consuming capacity.

### B. Accept Application (`POST /api/v1/admin/applications/{reference}/accept`)
1. Authorize session, `applications:accept`, department/programme scope.
2. Lock `EP_APPLICATIONS` row (`FOR UPDATE`) and verify `STATUS_CODE = 'UNDER_REVIEW'`.
3. Update `EP_APPLICATIONS` (`STATUS_CODE = 'ACCEPTED'`, `DECISION_AT = SYSTIMESTAMP`), `EP_SCRUTINY_RECORDS` (`IS_FINALIZED = 1`), `EP_COURSE_CAPACITY` (`ACCEPTED_COUNT + 1`, `PENDING_SCRUTINY_COUNT - 1`, `RECEIVED_COUNT` unchanged), insert `EP_APPLICATION_DECISIONS`, `EP_APPLICATION_STATUS_HISTORY`, and `EP_APPLICATION_AUDIT_LOGS`.
4. `COMMIT` atomically.

### C. Reject Application (`POST /api/v1/admin/applications/{reference}/reject`)
Same atomic flow as Acceptance, plus server-enforced non-whitespace `rejectionReason` (`BR-08`), updating `REJECTED_COUNT + 1` and `PENDING_SCRUTINY_COUNT - 1` while **preserving `RECEIVED_COUNT` and `IS_PERMANENTLY_CLOSED` (`BR-03`, `BR-04`)**.
