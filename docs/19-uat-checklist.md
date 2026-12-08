# Phase 5 — Formal UAT Checklist (Departmental Sign-Off Ready)

*Note: Track A results below were executed using synthetic test data against `InMemoryApiRepositories` + live HTTP + Browser QA. Track B (live Oracle 12c) remains pending authorized Dev/Test Oracle access.*

| Test ID | Module | Scenario | Preconditions | Steps | Expected Result | Actual Result (Track A) | Status | Remarks |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| UAT-PUB-01 | Homepage | Bilingual Marathi/English switch & programme totals | Portal + API running | Open `/?lang=mr` and `/?lang=en` | 19 courses, 1,170 seats, Open badge | Verified in browser (0 errors) | **PASS** | Track A |
| UAT-PUB-02 | Course Detail | `आवश्यक` vs `अपेक्षित` & Driving legal note | Portal + API running | Open `/courses/tally-basic` & `/courses/four-wheeler-driving` | Exact Marathi criteria & Driving note | Verified via `courses:validate` + UI | **PASS** | Track A |
| UAT-PUB-03 | Application | Valid submission & idempotency | Registration open | Fill form, submit once, verify redirect | `201`, `DEMO-SMKC-2026-000001`, receipt | Verified in browser + API test | **PASS** | Track A |
| UAT-PUB-04 | Application | Invalid mobile/PIN/date & closed/exhausted | API running | Submit invalid fields / closed course | `422` / `403` / `409`, capacity unchanged | Verified in automated suite | **PASS** | Track A |
| UAT-PUB-05 | Acknowledgement | Receipt details & A4 print layout | Submitted application | Open `/application/success?reference=...` | Ref, course, timestamp, status, print CSS | Browser print preview verified | **PASS** | Hardware print pending |
| UAT-PUB-06 | Tracking | OTP challenge, wrong OTP limit & status | Submitted application | Request OTP, test wrong OTP, then valid OTP | 3 wrong OTPs lock challenge; valid shows status | Verified in browser + API test | **PASS** | Real SMS/OTP pending |
| UAT-ADM-01 | Admin Auth | Valid login, invalid password, logout, expiry | Seeded synthetic officer | Login, verify session, logout, reuse token | Redirects cleanly; revoked token returns `401` | Verified in browser + API test | **PASS** | Track A |
| UAT-ADM-02 | Dashboard | KPI reconciliation & Citizen Portal link | Authenticated admin | Open `/admin/dashboard` | Totals match; `Citizen Portal` opens `/?lang=` | Verified in browser | **PASS** | Track A |
| UAT-ADM-03 | Scrutiny | Start Scrutiny, Accept, Reject, blank reason | `SUBMITTED` app | Start Scrutiny -> Accept; test blank Reject | Blank reject blocked (`422`); Accept finalizes | Verified in browser + API test | **PASS** | Track A |
| UAT-ADM-04 | Reports | Course-wise capacity & status totals | Authenticated admin | Open `/admin/reports` | 19 courses, accurate counts | Verified in browser | **PASS** | Track A |
| UAT-CON-01 | Concurrency | Final slot race & concurrent decisions | `limit=1` / `UNDER_REVIEW` | 3 parallel submits; parallel Accept+Reject | 1 submit wins; 1 decision wins | Verified in `phase5` test suite | **PASS** | Oracle `WAIT 5` Track B |
