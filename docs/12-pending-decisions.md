# 12 — Pending Decisions

**Document Status:** Living Decision Register  
**Rule:** None of the items below may be hardcoded or assumed in application code until formally confirmed by SMKC / the Women & Child Development / Social Development Department.

---

## 1. Pending Business & Departmental Rules (Confirmed Required Before Enforcement)

| ID | Topic | Open Question / Options | Current Code Handling |
| --- | --- | --- | --- |
| PD-01 | Courses per applicant | Can an applicant apply to only 1 course or multiple courses? | Not enforced |
| PD-02 | Duplicate applicant detection | How are duplicates detected (mobile, Aadhaar, name + DOB, etc.), and how do failed/incomplete submissions affect capacity? | Not enforced |
| PD-03 | Applicant age limits | Are there minimum/maximum age rules per programme/course (beyond Motor Vehicles Act rules for Driving)? | Age is computed live from DOB for display only; zero unapproved cutoffs enforced |
| PD-04 | Aadhaar vs alternative ID | Is Aadhaar strictly mandatory under applicable rules, or are alternative ID documents accepted? | Marked `proposed_mandatory` (`Approval Pending`) in doc checklist; zero Aadhaar number input collected |
| PD-05 | Exact document checklist | Which documents per course are mandatory, optional, conditional, or accepted residence proofs (plus 2–3 photo digital upload quantity)? | Displayed via synthetic mock fixture simulation in `document-requirements.ts`; no real uploads active |
| PD-06 | Secure tracking & mobile OTP verification | Is OTP or secondary identity verification required before submission and/or application status lookup? | Dev demo uses synthetic `DEMO-` lookup; production route shows unavailable notice until verification rules are confirmed |
| PD-07 | Edit / withdrawal / correction | Can applicants modify, withdraw, or appeal submitted/rejected applications? Is a "Needs Correction" status needed? | Pre-submission preview edit only; Phase 1.7 keeps finalized `ACCEPTED` / `REJECTED` records read-only without unapproved reopen or appeal UI |
| PD-08 | Registration schedule | Official application opening and closing dates/times (independent of seat-limit closure)? | Not hardcoded; production form route displays registration-unavailable notice |
| PD-09 | Admin approval hierarchy | Single-tier final approval vs course-wise reviewers + senior approver roles, and incomplete-verification override policy? | Phase 1.7 provides mock single-tier `SUBMITTED -> UNDER_REVIEW -> ACCEPTED | REJECTED` UI preview with provisional warnings; final hierarchy/policy deferred to Phase 2+ |
| PD-10 | SMS & email notifications | Are automated SMS/email alerts required, and via which SMKC gateway? | Deferred |
| PD-11 | Treatment of `अपेक्षित` vs `आवश्यक` & higher qualifications | For courses stating `अपेक्षित` (7th/8th pass), is relaxation allowed vs `आवश्यक` (10th/12th pass), and can higher qualifications substitute? | Preserved in UI & form prompts (`अपेक्षित` not forced mandatory; zero auto-rejection) |

---

## 2. Pending UI/UX, Content, Data & Infrastructure Confirmations

| ID | Topic | What Is Needed | Impacted Phase |
| --- | --- | --- | --- |
| PD-12 | SMKC ERP CSS & dashboard screens | Login screenshot & official `725×725` logo received (`references/design/`). Official ERP CSS source values and post-login dashboard screenshots remain helpful if available for final exactness. | Phase 1.4+ |
| PD-13 | Public footer contact & policy details | Official departmental phone number, municipal address, helpdesk email, Privacy Policy, Terms & Conditions, and Accessibility text (currently marked as placeholders). | Phase 1.4 |
| PD-14 | Final seat vs application cap confirmation | Confirm whether all 19 Excel seat counts (`1,170` total) are the final approved application acceptance caps | Phase 2 |
| PD-15 | Unique Application Number format | Confirm proposed pattern `SMKC-{PROGRAMME_CODE}-{YEAR}-{SEQUENCE}` (e.g., `SMKC-SKILL-2026-000001`) | Phase 2 (Server Sequence) |
| PD-16 | Bilingual translation sign-off | Review & approve the 96 English course criteria translations (`pending_review`), 19 Marathi course labels (`pending_review`), and provisional undertaking text | Phase 1.5 / Before Go-Live |
| PD-17 | Required report formats | Confirm whether Admin exports require Excel (`.xlsx`), PDF, CSV, or both | Phase 2 |
| PD-18 | Oracle DB & hosting details | Oracle Database version, Dev/Test DB access, document storage path policy, and verification of production Node.js version (`>=20.9.0` required by Next.js 16) | Phase 4 & 6 |
| PD-19 | Local Git setup | Official MinGit `2.56.1.windows.1` installed locally (`%LOCALAPPDATA%\Programs\Git\cmd\git.exe`) and local repository initialized on `main`; target GitHub repository remote configuration & push authorization remain pending | Phase 2+ / Hosting |
