# AGENTS.md — SMKC e-Participation Development Instructions

## 1. Project Context
- **Project Name:** SMKC e-Participation (`महानगरपालिका नागरिक सहभाग पोर्टल`)
- **Organization:** Sangli, Miraj & Kupwad City Municipal Corporation (SMKC)
- **Department:** Women and Child Development Department / Social Development Department
- **Initial Programme:** `महिला कौशल्य प्रशिक्षण कार्यक्रम` (Women's Skill Training Programme)
- **Architecture (Revised at Phase 4A):** Decoupled two-tier application architecture:
  - **Portal:** SMKC e-Participation Next.js (App Router) application with strict TypeScript, CSS3 / CSS Modules, bilingual Marathi (`mr`) and English (`en`) support, and BFF/UI security controls (does **NOT** connect directly to Oracle Database or use `node-oracledb`).
  - **Authoritative Backend & Persistence:** Separate SMKC e-Participation API Server (`/api/v1` over HTTPS/JSON) connected to **Oracle Database 12c** *(supersedes earlier Phase 0–3 notes assuming direct Next.js → Oracle integration)*.

## 2. Mandatory Pre-Work Rules
- **Read existing project documentation before making changes:** Always consult relevant files in `docs/` (especially `docs/01-project-requirements.md`, `docs/02-system-architecture.md`, `docs/03-business-rules.md`, `docs/11-development-progress.md`, and `docs/12-pending-decisions.md`) before designing or modifying features.
- **Inspect existing files before modifying code:** Read target files and surrounding modules before making edits.
- **Follow the existing architecture:** Keep Public Portal (`src/app/(public)`), Admin Portal (`src/app/(admin)`), API Route Handlers (`src/app/api`), Services (`src/services`), Repositories (`src/repositories`), Validations (`src/validations`), Configuration (`src/config`), Translations (`src/translations`), and server-only utilities (`src/lib`) strictly separated.

## 3. Technology & Scope Guardrails
- **Do not introduce new frameworks without approval:** Do not add separate frontend SPAs, Firebase, Supabase, PostgreSQL, MongoDB, PHP, Express.js, Tailwind/CSS-in-JS frameworks, or unapproved backend stacks.
- **Do not add unnecessary functionality:** Build only what is approved for the active development phase.
- **Do not rewrite unrelated code:** Keep edits tightly scoped to the requested task.
- **Reuse existing components:** Use shared configuration-driven components and dynamic routes (`[slug]`) instead of duplicating course pages or business logic.
- **Do not proceed to the next development phase without user approval:** Stop at each phase gate and wait for explicit review.

## 4. Data, Bilingual & UI Standards
- **Preserve original Excel data:** Never rewrite, shorten, or paraphrase the original Marathi eligibility criteria from `references/Kaushalya_Prashikshan_Course_Criteria.xlsx`. Maintain the exact distinction between `आवश्यक` and `अपेक्षित`, preserve notes (`टीप :`), exclude the `एकूण` total row from course lists, and verify changes using `npm run courses:validate`.
- **Maintain bilingual support:** Keep `src/translations/mr.json` and `src/translations/en.json` symmetric and type-checked. Keep English course criteria translations separate from authoritative Marathi Excel text and mark unapproved translations as `pending_review`.
- **Use strict TypeScript:** Keep `strict: true` and avoid `any` or unsafe type assertions.
- **Maintain mobile responsiveness and accessibility:** Ensure semantic HTML5 landmarks, proper `lang` attributes (`mr` / `en`), keyboard focus visibility, and responsive layouts across desktop, tablet, and mobile.
- **Common Navigation Aids (`GoToTop`, `BackNavigation`, & `Citizen Portal`):** Integrate `GoToTop` (`वर जा` / `Go to Top`, `prefers-reduced-motion` aware, hidden in print and on short screens) once per top-level portal shell (public and admin) without duplicate instances, use validated internal contextual `BackNavigation` controls on inner routes without adding unnecessary Back buttons to root landing pages (`/` or `/admin/dashboard`), and keep the Admin header **Citizen Portal** (`नागरिक पोर्टल`) control (`target="_blank"`, `rel="noopener noreferrer"`, `href="/?lang=<locale>"`) free of admin query parameters or session tokens so officers can open the public portal without altering their admin tab or session.
- **Confirmed Administrative Keyboard Shortcut (`Alt + Shift + A`):** The permanent confirmed public-portal keyboard shortcut to open `/admin/login` securely in a new tab (`noopener,noreferrer`, preserving active `mr`/`en` locale and existing public/form state) is **Alt + Shift + A** (`AdminKeyboardShortcut` mounted once in `src/app/(public)/layout.tsx`, configured in `src/config/keyboard-shortcuts.config.ts`). It must ignore text entry inputs, IME composition, open dialogs, and repeated keydowns, never introduce a visible public Admin navigation link, never bypass server-side authorization guards, and must not be changed to `Ctrl + Shift + M` or any unapproved key combination.
- **UI/UX discipline:** Do not invent final SMKC branding, color palettes, typography, or municipal logos; follow official SMKC ERP design references once provided.
- **Respect pending business decisions:** Do not hardcode or enforce pending rules listed in `docs/12-pending-decisions.md`. When implemented in Phase 2+, application capacity limits and rejection reason rules must be enforced server-side with atomic Oracle transactions.

## 5. Security, Database & Deployment Restrictions
- **Never expose database credentials or sensitive information:** Keep secrets in `.env.local` (never committed) and server-only code (`import "server-only"`). The Next.js portal must **never** hold Oracle Database credentials or connect directly to Oracle; Oracle connectivity belongs strictly to the separate External API Server. Never expose Aadhaar numbers, bank details, or private applicant documents in client bundles or `public/`.
- **Do not use real PII in mock data:** Never place real Aadhaar numbers, bank account numbers, phone numbers, or personal documents in `src/mocks/` or `tests/`.
- **Do not connect to the production Oracle database:** Development and testing must never connect to any SMKC production database.
- **Do not deploy without explicit authorization:** Never deploy to staging or production without explicit user and SMKC authorization.

## 6. Verification & Documentation Hygiene
- **Update project documentation after significant changes:** Keep `docs/11-development-progress.md` and affected architecture/decision docs in sync with code changes.
- **Test functionality before marking it complete:** Run `npm run typecheck`, `npm run lint`, `npm run courses:validate`, `npm test`, and `npm run build` (using `npm.cmd` in Windows PowerShell if script execution policy blocks `npm.ps1`), and never claim a check passed without executing it.
- **Permanent Post-Change Self-Review & Immediate Fix Responsibility:** After implementing any task or phase, independently review the final code diff, inspect affected existing features, run tests/typecheck/lint/build/browser/API checks, inspect logs and console errors, check security boundaries, responsive UI, bilingual `mr`/`en` behavior, and business-rule consistency, and fix any locally solvable error immediately before reporting completion.

## 7. Autonomous Development and Execution Instructions
- **Autonomous execution within approved scope:** Perform all project development and implementation tasks independently — inspect the workspace, create/organize directories (`references/`, `docs/`, `src/`, `database/`, `scripts/`, `tests/`), initialize/configure Next.js and tools, install dependencies, extract/validate Excel data, execute terminal commands, resolve configuration/build errors, run build/lint/TypeScript/test checks, start and verify the local dev server, and maintain local Git configuration/history once `git` is available.
- **Do not offload executable work to the user:** Never ask the user to manually create files, folders, configurations, or run terminal commands that the agent can perform directly.
- **Escalate only true blockers:** Request user intervention only when an essential permission, credential, missing host tool/inaccessible resource, or pending business decision (`docs/12-pending-decisions.md`) prevents progress. Never fabricate missing reference files.
- **Strict safety boundaries:** Never overwrite unrelated projects, modify production infrastructure, connect to any production Oracle database, push to remote repositories, or deploy without explicit user authorization.
- **Phase-end reporting:** After each approved phase, deliver an implementation report containing actual results, observed verification statuses, and remaining blockers.

*(Note: Antigravity natively discovers and loads `AGENTS.md` from the workspace root as a workspace rule file; no duplicate rule copy is maintained elsewhere.)*
