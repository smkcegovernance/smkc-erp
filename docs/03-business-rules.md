# 03 — Business Rules

**Document Status:** Split between Confirmed Rules and Pending Departmental Decisions

---

## 1. Confirmed Business Rules (Must Be Enforced in Backend & Database Phases)

| ID | Rule | Implementation Requirement |
| --- | --- | --- |
| BR-01 | **Independent Course Limits** | Every course has an independent application limit based on its Excel capacity (`संख्या`). |
| BR-02 | **Permanent Closure on Limit** | Once successful applications for a course reach its limit (e.g., 60 for Tally Basic), registration for that course must permanently close. |
| BR-03 | **Rejected Applications Do Not Reopen Capacity** | Rejecting a submitted application later must **never** decrement the consumed application count or reopen closed registrations. |
| BR-04 | **Capacity Count Basis** | Course application capacity is measured by **successfully recorded applications**, not by finally accepted applications. |
| BR-05 | **Server-Side & Atomic Enforcement** | Limit enforcement must execute in server-side business logic using atomic Oracle transactions / row locking (`SELECT ... FOR UPDATE` or atomic conditional counter update). Frontend UI state alone is insufficient. |
| BR-06 | **Unique Application Number** | Every successfully recorded application must receive a unique Application Number. |
| BR-07 | **Admin Scrutiny Decision** | Authorized municipal officials must be able to accept or reject applications. |
| BR-08 | **Mandatory Rejection Reason** | Rejecting an application must require a non-empty rejection reason stored with decision history. |
| BR-09 | **Bilingual Portal Support** | Public and validation interfaces must support both Marathi and English. |
| BR-10 | **Target Geographic Eligibility** | The initial Women's Skill Training Programme is intended for eligible women residing within Sangli, Miraj & Kupwad City Municipal Corporation (SMKC) municipal limits. |

---

## 2. Informational & Preview Enforcement Boundaries (Phase 1.3 through Phase 1.7)

- All 96 course eligibility criteria and notes from Excel (`आवश्यक` vs `अपेक्षित` plus the Driving Motor Vehicles Act note) are displayed strictly for citizen information and officer scrutiny inspection on `/courses/[slug]`, `/apply/[slug]`, `/admin/courses`, and `/admin/applications/[reference]` (dev preview only).
- Frontend form validation in `/apply/[slug]` checks **technical input syntax only** (empty fields, valid calendar date, non-future DOB, 10-digit mobile syntax, email syntax, 6-digit PIN syntax, synthetic attachment format, and checkbox state) — never implementing age cutoffs, Aadhaar verification, OTP checks, duplicate checks, capacity enforcement, or automatic rejection for `अपेक्षित` or subjective answers.
- Selecting `Sangli` / `Miraj` / `Kupwad` in the Residential step records claimed city only and is never treated as verified local residence proof.
- Driving criterion `#6` (`टीप : ...`) renders separately as a legal informational notice rather than an auto-disqualifying Yes/No rule in both public form and admin scrutiny panels.
- Access to `/apply/[slug]`, `/application/success`, `/track-application`, and all Admin workspace routes (`/admin/dashboard`, `/admin/programmes`, `/admin/courses`, `/admin/applications`, `/admin/applications/[reference]`, `/admin/reports`, `/admin/users`, `/admin/settings`) is guarded server-side (`isDevelopmentFormPreviewEnabled()`) and restricted to local development; final public registration, officer login/sessions, server sequence allocation, and authenticated tracking remain disabled until backend & database phases are completed.
- All Phase 1.5–1.7 status transitions and fixtures preserve the `BR-08` mandatory non-whitespace rejection reason rule, allow only `SUBMITTED -> UNDER_REVIEW -> ACCEPTED | REJECTED` demonstration transitions (no `HOLD`/`FORWARDED`/`RETURNED`), keep `ACCEPTED` / `REJECTED` strictly finalized and read-only, never score or auto-reject applicants, and never decrement received counts or reopen course application capacity after rejection (`BR-03`, `BR-04`).
- Scrutiny verification states (`PENDING`, `VERIFIED`, `DISCREPANCY`, `NOT_APPLICABLE`) in `src/config/scrutiny.config.ts` are proposed interface indicators only (`NOT_APPLICABLE` prohibited on `आवश्यक` criteria and `proposed_mandatory` documents) and do not independently mutate overall application status or consume course capacity.

---

## 3. Pending Business Rules (Must NOT Be Hardcoded or Enforced Yet)

The following rules require formal SMKC departmental confirmation (tracked further in [`12-pending-decisions.md`](12-pending-decisions.md)):

1. **Number of courses allowed per applicant:** Single course only vs multiple courses per applicant.
2. **Duplicate applicant identification method:** Basis for detecting duplicate submissions (mobile number, Aadhaar, name + DOB, etc.) and how failed/incomplete attempts interact with capacity.
3. **Applicant age limits:** Minimum/maximum age rules per programme or course (including Motor Vehicles Act age eligibility for Driving).
4. **Mandatory Aadhaar requirement & alternatives:** Whether Aadhaar is legally mandatory or alternative ID proofs are accepted.
5. **Exact mandatory document checklist:** Final mandatory vs optional vs conditional document list per course.
6. **Mobile OTP verification:** Whether OTP is required before submission and/or application status tracking.
7. **Application modification and withdrawal:** Whether applicants can edit or withdraw submitted applications, and whether "Needs Correction" status is required.
8. **Registration dates:** Official opening and closing dates/times (independent of seat-limit closure).
9. **Administrative approval hierarchy:** Single-tier admin approval vs course-wise reviewers + final approver roles.
10. **SMS and email notifications:** Whether automated notifications are required and which municipal gateway is used.
11. **Treatment of qualifications marked `अपेक्षित` vs `आवश्यक`:** Whether courses stating `अपेक्षित` (expected, e.g., 7th/8th pass) allow relaxation during scrutiny compared to `आवश्यक` (required, e.g., 10th/12th pass).

---

## 4. Phase 2 Server-Side Policy Classification (`src/config/backend-policy.config.ts`)

- `PRODUCTION_DEFAULT_POLICY` keeps public submission, unverified tracking, administrative decisions, production reference allocation, and all unresolved `PD-01`–`PD-18` departmental items **disabled / fail-closed** (`REGISTRATION_UNAVAILABLE`, `UNAUTHORIZED_OPERATION`, `UNRESOLVED_MANDATORY_POLICY`).
- `createSyntheticTestPolicy()` is explicitly flagged `isOfficialSmkcPolicy: false` and `environment: "synthetic_test"` solely for isolated automated backend testing of `BR-01`–`BR-10`, transaction rollback, idempotency, concurrency, scrutiny, and mandatory `BR-08` rejection reasons.
