# 08 — Database Design

**Document Status:** Phase 4A Oracle 12c Package Specification (`database/oracle12c/`)  
**Phase Gate:** No Oracle Database is connected or DDL executed in Phase 4A. Authoritative Oracle 12c connectivity belongs exclusively to the separate **External API Server (Phase 4B)** — the Next.js portal never connects directly to Oracle.  
**Detailed Artifacts:** See [`database/oracle12c/00_README.md`](../database/oracle12c/00_README.md) and [`15-oracle12c-data-dictionary-er.md`](15-oracle12c-data-dictionary-er.md).

---

## 1. Pending Prerequisites Before Schema Finalization

A finalized Oracle DDL schema **cannot** be locked in until SMKC confirms:
1. Target SMKC Oracle Database version and hosting network topology
2. Availability of a dedicated SMKC Development / Testing Oracle instance
3. Node.js Oracle driver compatibility (`node-oracledb` thick vs thin mode depending on Oracle version and runtime)
4. Pending business rules in [`12-pending-decisions.md`](12-pending-decisions.md) (e.g., duplicate applicant keys, Aadhaar storage policy, multi-course selection, approval hierarchy, correction/withdrawal statuses)

---

## 2. Preliminary Logical Entity Groups (From Reference Plan)

| Proposed Entity | Purpose | Notes / Open Dependencies |
| --- | --- | --- |
| `PROGRAMMES` (`COMPETITIONS`) | Competitions, skill training schemes, initiatives | Supports future non-training initiatives |
| `COURSES` | Course details, duration, capacity, status | Compatible with `toOracleCourseMigrationRecords()` in `src/config/courses.ts` |
| `COURSE_CRITERIA` | Preserved Marathi criteria, order, notes, keyword class | Retains `आवश्यक` vs `अपेक्षित` distinction + reviewable EN text |
| `COURSE_FORM_FIELDS` | Dynamic per-programme/course form definitions | Pending final field matrix |
| `COURSE_DOCUMENT_REQUIREMENTS` | Mandatory/optional/conditional document rules | Pending departmental document checklist |
| `APPLICANTS` | Citizen profile records | Duplicate-identification columns pending approval |
| `APPLICATIONS` | Submitted applications, unique Application Number, status | Application Number format pending |
| `APPLICATION_DOCUMENTS` | Metadata & private server storage references | Sensitive PII access restrictions apply |
| `ADMIN_USERS` & `ROLES` | Municipal officials and RBAC permissions | Approval hierarchy pending |
| `APPLICATION_REMARKS` | Reviewer notes and **mandatory rejection reason** | Rejection reason confirmed mandatory |
| `APPLICATION_HISTORY` | Timestamped status transitions and actor IDs | Required for scrutiny auditability |
| `AUDIT_LOGS` | Security & admin action audit trail | Phase 3/4 scope |

---

## 3. Confirmed Transactional Invariant for Capacity Enforcement

When Oracle integration is built in Phase 4, course application limits (`BR-01`–`BR-05`) must be enforced inside a single atomic Oracle transaction:

1. Lock the target course capacity row (`SELECT application_limit, successful_count, is_closed FROM courses WHERE course_id = :id FOR UPDATE`).
2. Reject the transaction if `is_closed = 1` or `successful_count >= application_limit`.
3. Insert the `APPLICATIONS` record with a unique generated Application Number.
4. Increment `successful_count = successful_count + 1` and permanently set `is_closed = 1` when `successful_count = application_limit`.
5. Commit atomically. Later application rejections must **never** decrement `successful_count` or reset `is_closed`.

---

## 4. Phase 2 Candidate Keys, Constraints & Idempotency Preparation (No Oracle DDL Yet)

- **Candidate Primary & Unique Keys:**
  - `PROGRAMMES`: PK `PROGRAMME_CODE` (unique `SLUG`).
  - `COURSES`: PK `COURSE_CODE`, FK `PROGRAMME_CODE -> PROGRAMMES`, unique `(PROGRAMME_CODE, SLUG)` and `SR_NO`.
  - `COURSE_CAPACITIES`: PK `COURSE_CODE`, FK `COURSE_CODE -> COURSES`, non-negative check constraints on `APPROVED_APPLICATION_LIMIT` and `RECEIVED_COUNT`.
  - `APPLICATIONS`: PK `APPLICATION_ID`, unique `APPLICATION_NUMBER`, FK `(PROGRAMME_CODE, COURSE_CODE)`, unique `IDEMPOTENCY_KEY` (or dedicated `APPLICATION_IDEMPOTENCY` table storing `IDEMPOTENCY_KEY`, `PAYLOAD_HASH`, `APPLICATION_ID`, `CREATED_AT`).
  - `APPLICATION_ELIGIBILITY_RESPONSES`, `APPLICATION_DOCUMENTS`, `APPLICATION_CRITERION_VERIFICATIONS`, `APPLICATION_DOCUMENT_VERIFICATIONS`, `APPLICATION_DECISIONS`, `APPLICATION_STATUS_HISTORY`, `AUDIT_LOGS`: FK `APPLICATION_ID -> APPLICATIONS` (append-only constraints on history and audit logs).
- **Phase 4 Deferred Oracle Work:** Sequence objects (`SEQ_SMKC_APP_...`), `SELECT ... FOR UPDATE` row locking, durable idempotency persistence, and tamper-evident audit tables will be finalized and executed only after SMKC confirms `PD-01`–`PD-18` and provides a Dev/Test Oracle instance.
