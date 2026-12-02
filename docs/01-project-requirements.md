# 01 — Project Requirements

**Document Status:** Phase 0 Baseline  
**Primary Sources:** Latest Phase 0 Architectural Specification, `references/Kaushalya_Prashikshan_Course_Criteria.xlsx`, `references/SMKC_Competition_Portal_Chat_Summary_EN.txt`, and `references/SMKC_Competition_Portal_Complete_Project_Plan_EN.txt`.

> **Precedence Rule:** Latest project instructions supersede conflicting items in older reference documents (for example, the streamlined public navigation structure without separate Department Information or Skill Training tabs, and the 19-course Excel dataset superseding earlier mentions of 16 courses).

---

## 1. Confirmed Project Identity

| Attribute | Value |
| --- | --- |
| Project Name | SMKC e-Participation |
| Marathi Name | महानगरपालिका नागरिक सहभाग पोर्टल |
| Organization | Sangli, Miraj & Kupwad City Municipal Corporation (SMKC) |
| Initial Department | महिला व बालविकास विभाग / समाजविकास विभाग (Women and Child Development / Social Development Department) |
| Initial Programme | महिला कौशल्य प्रशिक्षण कार्यक्रम (Women's Skill Training Programme) |
| Application Type | Public-facing online application portal + secure administrative portal |

---

## 2. Confirmed Functional Scope & Extensibility

1. **Multi-Programme Platform:** The system must support future municipal competitions, skill training programmes, and public participation initiatives without duplicating page code per programme.
2. **Public Portal Capabilities (Target):**
   - Homepage showcasing active programmes/competitions/courses directly
   - Dynamic course/programme detail and application pages via reusable dynamic routes
   - Bilingual Marathi (`mr`) and English (`en`) experience
   - Submission confirmation with unique Application Number
   - Application status tracking and Contact Us page
3. **Administrative Portal Capabilities (Target):**
   - Secure Admin Login and Role/User Management
   - Dashboard & Reports
   - Programme & Course Management
   - Application Scrutiny, Document Verification, Eligibility Verification
   - Accept / Reject workflow with mandatory rejection reason
   - Application History & Audit Logging

---

## 3. Confirmed Technology Constraints

- **Required Stack:** Next.js (App Router), TypeScript (strict mode), HTML5, CSS3 & CSS Modules, Node.js runtime, Next.js Route Handlers, Oracle Database (Phase 4), Git & GitHub, Marathi + English bilingual support.
- **Prohibited Technologies:** Separate React SPA/frontend project, Firebase, Supabase, PostgreSQL, MongoDB, PHP, Express.js, or any separate backend framework.
- **Runtime Advisory:** Selected Next.js (`16.4.6`) requires Node.js `>=20.9.0`. Do **not** assume existing SMKC production servers support this Node.js version; confirm hosting runtime compatibility prior to deployment.

---

## 4. Non-Functional & Security Requirements

- **Server-First Execution:** Keep database credentials, business limits, document access, and admin controls isolated on the server.
- **Sensitive Data Protection:** Never expose applicant documents in `public/`, never store DB credentials in frontend bundles, and never commit secrets or real applicant PII in mocks or Git history.
- **Accessibility & Responsiveness:** Semantic HTML5, mobile/tablet/desktop support, and accurate UTF-8 Devanagari Marathi rendering.
- **Phase Gating:** Only Phase 0 initialization artifacts are active right now; subsequent phases require explicit user approval.
