# 06 — Application Form Design & Preliminary Document Framework

**Document Status:** Phase 1.4 Development-Only Six-Step Dynamic Form Prototype Active (Production Access Guarded Server-Side; Pending Departmental Sign-Off)

---

## 1. Design Principle: Configuration-Driven Six-Step Dynamic Form Architecture

Rather than building 19 separate forms, [`ApplicationFormShell`](../src/components/forms/ApplicationFormShell.tsx) renders a single configuration-driven, six-step multi-programme workflow resolved dynamically from [`src/config/application-form.config.ts`](../src/config/application-form.config.ts), [`src/config/courses.ts`](../src/config/courses.ts), and [`src/config/document-requirements.ts`](../src/config/document-requirements.ts):

1. **Section 1 — Course Information (`course_info`):** Read-only bound course metadata from Excel (`courseCode`, `duration`, `seatCapacity`, `आवश्यक`/`अपेक्षित` qualification, links back to `/courses/[slug]` and `/apply`).
2. **Section 2 — Personal Information (`personal_info`):** Full name, Gender (`SMKC-WCD-SKILL-2026` programme-scoped Women option, configurable for future municipal programmes), Date of Birth + automatic completed-years age calculation (no unapproved min/max cutoff), Mobile (10-digit syntax only), Email (optional syntax check), and Highest Education. Aadhaar and bank account inputs are intentionally excluded.
3. **Section 3 — Residential Information (`residential_info`):** Claimed city (`Sangli` / `Miraj` / `Kupwad` — explicitly non-verified), complete address, provisional ward input (no invented municipal ward master data), 6-digit PIN code, and proposed residence proof selector.
4. **Section 4 — Course-Specific Eligibility (`course_eligibility`):** Maps all 95 `entryType === "criterion"` Excel entries dynamically using `criterionId` (`<COURSE_CODE>-CR-<order>`), preserving exact Marathi wording + `pending_review` English text across `education_level`, `yes_no`, and `acknowledgement` controls. Course #18 Driving criterion `#6` (`टीप : ...`) renders separately as a non-question legal note.
5. **Section 5 — Document Requirements & Provisional Declaration (`document_requirements`):** Reuses [`src/config/document-requirements.ts`](../src/config/document-requirements.ts) with synthetic fixture attachment simulation ([`MockDocumentUpload`](../src/components/forms/MockDocumentUpload.tsx)) and [`DeclarationSection`](../src/components/forms/DeclarationSection.tsx) (provisional checkbox explicitly not a legal replacement for signed undertaking).
6. **Section 6 — Read-Only Application Preview (`preview`):** Summarizes all sections with jump-to-edit controls and a **permanently disabled Submit Application** button.

---

## 2. Field Classification & State / Validation Architecture

Every configured field distinguishes 5 policy statuses (`FormPolicyApprovalStatus` in [`src/types/application-form.ts`](../src/types/application-form.ts)):
- `confirmed_business_rule` (e.g., Women's target scope & SMKC cities for `SMKC-WCD-SKILL-2026`)
- `technical_validation` (non-empty strings, calendar DOB validity, non-future DOB, mobile/email/PIN syntax)
- `proposed_departmental_requirement` (e.g., criteria containing `आवश्यक`)
- `conditional_requirement` (e.g., optional/desirable prompts, conditional passbook/income/caste documents)
- `pending_departmental_decision` (age limits, ward master data, Aadhaar mandate, OTP, `अपेक्षित` relaxation, higher-qualification substitution, declaration legal text)

- **State & Storage Hygiene:** Active step (`0..5`), form entries, and mock attachment metadata live strictly inside transient in-memory `React state` (`ApplicationFormState`) — never persisted to `localStorage`, `sessionStorage`, cookies, URL parameters, console logs, or servers, while surviving `EN`/`मराठी` switches on the same route.
- **Validation Module ([`src/validations/application-form.ts`](../src/validations/application-form.ts)):** Executes purely client technical checks (`calculateAgeFromIsoDate`, `validatePersonalSection`, `validateResidentialSection`, `validateEligibilitySection`, `validateDocumentAndDeclarationSection`) for demonstration feedback. All final validation and enforcement MUST be repeated atomically on the server in Phase 2/4.

---

## 3. Preliminary Document Checklist Framework (`src/config/document-requirements.ts`)

| Category | Item | Preliminary Classification | Pending Rule / Config Notes |
| --- | --- | --- | --- |
| Identity & Age Proof | Aadhaar Card | `proposed_mandatory` | Proposed mandatory by department; legal & administrative approval pending (`PD-04`) |
| Identity & Age Proof | PAN Card or Voter ID | `optional` | Optional secondary identity proof if available |
| Identity & Age Proof | School Leaving Certificate or Birth Certificate | `pending_confirmation` | Proposed age proof; per-course age rules remain pending (`PD-03`, `PD-05`) |
| Educational Proof | Dynamic by Course (`7th` / `8th` / `10th` / `12th` marksheet or passing cert) | `pending_confirmation` for `अपेक्षित` (`7th`, `8th`); `proposed_mandatory` for `आवश्यक` (`10th`, `12th`) | Higher educational qualification substitution configurable via `higherQualificationSubstitution` (`pending_departmental_decision`, `PD-11`) |
| Local Residence Proof | Ration Card / Electricity Bill / House Tax Receipt / Residence Certificate | `pending_confirmation` | Verifies residence within Sangli, Miraj, or Kupwad municipal limits; final accepted alternatives pending (`PD-05`) |
| Other Documents | Recent passport-size photographs (`2–3` stated) | `pending_confirmation` | Digital upload count remains pending |
| Other Documents | Signed undertaking (regular attendance & employment/self-employment willingness) | `proposed_mandatory` | Exact form declaration wording pending confirmation |
| Other Documents | Bank passbook copy | `conditional` | Only if stipend or financial assistance applies |
| Other Documents | Income certificate | `conditional` | Only where applicable under approved rules |
| Other Documents | Ration card category | `conditional` | Where category verification applies |
| Other Documents | Caste certificate | `conditional` | Where applicable under approved departmental rules |

---

## 2. Preliminary Field Sections (Identified in Reference Plan — Pending Final Sign-off)

1. **Selected Programme & Course:** Read-only bound from dynamic route (`courseCode` / `slug`).
2. **Applicant Personal Details:** Full name, date of birth, age/eligibility confirmation (age rules pending).
3. **Contact Information:** Mobile number (OTP requirement pending), optional email.
4. **Address & Local Residence:** Residential address within Sangli, Miraj, or Kupwad municipal limits.
5. **Educational Qualification:** Dynamically matched to the selected course's qualification level (7th / 8th / 10th / 12th).
6. **Course-Specific Eligibility & Declarations:**
   - Course criteria checklist & undertaking (regular attendance, employment/self-employment willingness).
   - Special legal eligibility notice for **Driving** (Learner's Licence & Motor Vehicles Act conditions).
7. **Dynamic Document Upload Section:**
   - Identity & Age Proof (Aadhaar / secondary ID / LC or Birth Certificate — exact mandatory status pending).
   - Course-matched educational marksheet / certificate.
   - Local SMKC residence proof (Ration Card / Electricity Bill / House Tax Receipt / Residence Certificate — final accepted list pending).
   - Optional/conditional items (Passport photograph, Bank Passbook copy if financial support applies, Income/Caste certificate if applicable).

---

## 4. Planned Security & Server Integration Requirements (Deferred to Phase 2/3)

- **Bilingual Labels & Errors:** Every field label, helper note, and validation message supports Marathi and English.
- **Server-Side Authority:** Allowed file MIME types (planned `PDF`, `JPG`, `PNG`), `MAX_UPLOAD_SIZE_BYTES` (`5 MB` default in `.env.example`), required documents per final departmental checklist, and atomic course capacity locks will all be enforced on the server before storage or persistence.
- **Authoritative Application Number Generation:** Production application reference numbers (proposed pattern `SMKC-{PROGRAMME_CODE}-{YEAR}-{SEQUENCE}` configured in [`src/config/application-status.config.ts`](../src/config/application-status.config.ts), pending departmental approval) will be issued strictly inside committed server Oracle transactions rather than timestamps or client code. All Phase 1.5 demonstrations use `DEMO-` prefixed codes and synthetic records in [`src/mocks/application-fixtures.ts`](../src/mocks/application-fixtures.ts).
- **Private Storage & Verification:** Production applicant uploads must write solely to private storage outside `public/`, and production `/track-application` lookups will require an approved secure verification mechanism prior to disclosing application records.
- **Development-Only Guard:** Until Phase 2/3 security controls and departmental approvals are complete, `/apply/[slug]`, `/application/success`, `/track-application`, and `/admin/applications/[reference]` dev demonstrations stay disabled outside authorized local development via `isDevelopmentFormPreviewEnabled()`.

---

## 5. Phase 1.7 Administrative Scrutiny Integration Notes

- All 95 criterion-linked eligibility questions built via [`buildCourseEligibilityQuestions`](../src/config/application-form.config.ts) and 11 preliminary document framework entries from [`document-requirements.ts`](../src/config/document-requirements.ts) map cleanly 1:1 into `/admin/applications/[reference]` using synthetic applicant fixtures in [`application-fixtures.ts`](../src/mocks/application-fixtures.ts) (`DEMO-SMKC-2026-000001..000004`).
- Driving legal note `#6` stays isolated outside criterion Yes/No prompts, while document previews render watermarked synthetic wireframes without exposing real ID documents or public assets.
- All verification status markings (`PENDING`, `VERIFIED`, `DISCREPANCY`, `NOT_APPLICABLE`) and temporary remarks stay strictly in browser memory (`AdminMockStateProvider`) until Phase 2+ server persistence and immutable audit tables are approved.
