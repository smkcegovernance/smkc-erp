# 08 — Database Design

**Document Status:** PRELIMINARY PROPOSAL ONLY — NOT FINALIZED  
**Phase Gate:** No Oracle Database is created, installed, or connected in Phase 0.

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
