# 04 — Website Architecture

**Document Status:** Phase 1.7 Public & Admin Portal Scrutiny Preview Architecture Active (Development-Only Demos Guarded Server-Side + Common Navigation Aids)

---

## 1. Public Portal Navigation (Confirmed)

Per approved specifications, the Public Portal top-level navigation consists solely of:

1. **Home / मुख्यपृष्ठ** (`/`) — Programme introduction, statistics, and complete 19-course catalogue
2. **Apply Online / ऑनलाइन अर्ज** (`/apply`) — Shared course catalogue discovery view (remains active when viewing `/courses/[slug]`, `/apply/[slug]`, and `/application/success`)
3. **Track Application / अर्जाची स्थिती** (`/track-application`) — Application tracking frontend (`ApplicationTrackingShell` dev demo in local development; `TrackingUnavailableNotice` outside development)
4. **Contact Us / संपर्क** (`/contact`) — Placeholder route (Contact details pending departmental confirmation)
5. **Marathi / English Language Switch** (`EN` / `मराठी`)

Separate tabs for "Department Information" and "Skill Training" are intentionally excluded. Configuration lives in [`src/config/navigation.config.ts`](../src/config/navigation.config.ts). [`PublicNav`](../src/components/public/PublicNav.tsx) keeps **Apply Online** active across `/apply`, `/apply/[slug]`, `/courses/[slug]`, and `/application/success`.

---

## 2. Public Layout & Multilingual Routing Architecture

- **Server-First Layout (`src/app/(public)/layout.tsx`):** Wraps all public routes with an accessible skip link, [`PublicHeader`](../src/components/public/PublicHeader.tsx), [`PublicNav`](../src/components/public/PublicNav.tsx), main landmark (`#main-content`), and [`PublicFooter`](../src/components/public/PublicFooter.tsx).
- **Locale Synchronization (`src/proxy.ts` + `src/lib/i18n/server-locale.ts`):** Synchronizes `?lang=mr|en`, `x-smkc-locale`, and `smkc_locale` cookie across `<html lang>`, header, navigation, pages, and footer.

---

## 3. Phase 1.2 & Phase 1.3 Public Routes Architecture

- **Homepage (`/` — `src/app/(public)/page.tsx`):** Renders [`ProgrammeOverview`](../src/components/public/ProgrammeOverview.tsx), [`ProgrammeStatistics`](../src/components/public/ProgrammeStatistics.tsx), and [`CourseCatalogue`](../src/components/public/CourseCatalogue.tsx) for `महिला कौशल्य प्रशिक्षण कार्यक्रम` (`Women's Skill Training Programme`).
- **Apply Online (`/apply` — `src/app/(public)/apply/page.tsx`):** Reuses the exact same `ProgrammeStatistics` and `CourseCatalogue` components with no duplicated filtering logic.
- **Course Discovery Controls (`src/lib/courses/catalogue-filter.ts` + `CourseCatalogueClient.tsx`):** Local client-side case-insensitive search (whitespace-normalized across English & Marathi course labels), Education Standard filter (`All`, `7th`, `8th`, `10th`, `12th`), Duration filter (`All`, `30 Days`, `45 Days`), live count display, empty state, and Reset Filters action — preserving Excel `Sr. No.` order without making backend calls or enforcing eligibility exclusions.
- **Dynamic Individual Course Detail Pages (`/courses/[slug]` — `src/app/(public)/courses/[slug]/page.tsx`):**
  - Resolves all 19 courses dynamically via [`getCourseDetailBySlug`](../src/lib/courses/course-detail.ts) and returns HTTP `404` via [`not-found.tsx`](../src/app/%28public%29/courses/%5Bslug%5D/not-found.tsx) for invalid slugs.
  - Renders [`CourseBreadcrumb`](../src/components/public/CourseBreadcrumb.tsx) (`Home → Apply Online → Course Name`), [`CourseDetailHeader`](../src/components/public/CourseDetailHeader.tsx), [`CourseSummary`](../src/components/public/CourseSummary.tsx), [`CourseEligibilityCriteria`](../src/components/public/CourseEligibilityCriteria.tsx) (all 96 Excel criteria & notes plus the dedicated Driving Motor Vehicles Act note section), [`CourseDocumentRequirements`](../src/components/public/CourseDocumentRequirements.tsx) (configurable preliminary document framework), [`CourseImportantInstructions`](../src/components/public/CourseImportantInstructions.tsx), and [`CourseRegistrationStatus`](../src/components/public/CourseRegistrationStatus.tsx) (disabled **Apply Now** button in Not Yet Open state).
- **Development-Only Dynamic Application Form Route (`/apply/[slug]` — `src/app/(public)/apply/[slug]/page.tsx`):**
  - Validates the slug via `getCourseDetailBySlug(slug)` (`notFound()` HTTP `404` on invalid slugs).
  - Enforces [`isDevelopmentFormPreviewEnabled`](../src/lib/env/preview-guard.ts) server-side (`export const dynamic = "force-dynamic"`). Outside authorized local development builds (e.g. `next start`), renders [`RegistrationUnavailableNotice`](../src/components/forms/RegistrationUnavailableNotice.tsx) and never mounts the interactive form shell.
  - Inside authorized local development, renders the reusable six-step [`ApplicationFormShell`](../src/components/forms/ApplicationFormShell.tsx) with temporary in-memory state (`React state` only; no browser persistence), bilingual switching preservation, mock attachment simulation, provisional declaration, permanently disabled final submission, and a development-only **Preview Sample Acknowledgement** link (`/application/success?course=[slug]`).
- **Application Acknowledgement Route (`/application/success` — `src/app/(public)/application/success/page.tsx`):**
  - Guarded server-side by `isDevelopmentFormPreviewEnabled()`; outside dev mode renders `AcknowledgementUnavailableNotice` cleanly.
  - Inside local dev mode, renders [`ApplicationAcknowledgement`](../src/components/public/ApplicationAcknowledgement.tsx) / printable A4 [`AcknowledgementReceipt`](../src/components/public/AcknowledgementReceipt.tsx) using fixed synthetic non-PII course data (`buildSyntheticAcknowledgementViewModel`, passing `srNo` so only `tally-basic` links `?demoRef=DEMO-SMKC-2026-000001` while other courses use non-colliding `DEMO-SMKC-2026-0100XX` references without cross-course mismatch), explicit **DEMONSTRATION — NOT A VALID MUNICIPAL RECEIPT** watermark, and dedicated print stylesheet (`@media print`).
- **Application Tracking Route (`/track-application` — `src/app/(public)/track-application/page.tsx`):**
  - Guarded server-side by `isDevelopmentFormPreviewEnabled()`; outside dev mode renders [`TrackingUnavailableNotice`](../src/components/public/TrackingUnavailableNotice.tsx) without exposing sample fixtures or active lookup inputs.
  - Inside local dev mode, renders [`ApplicationTrackingShell`](../src/components/public/ApplicationTrackingShell.tsx) allowing synthetic lookup & inspection across `SUBMITTED`, `UNDER_REVIEW`, `ACCEPTED`, and `REJECTED` fixtures ([`src/mocks/application-fixtures.ts`](../src/mocks/application-fixtures.ts)) with chronological progress milestones (`ApplicationStatusTimeline`) and fictional rejection reasons restricted exclusively to `REJECTED` records.

---

## 4. Admin Portal Architecture (Phase 1.6 Guarded UI Preview)

All Admin routes live under `src/app/(admin)/admin/` without mounting citizen public headers or footers:

- **`/admin` (`src/app/(admin)/admin/page.tsx`):** Redirects cleanly to `/admin/login`.
- **`/admin/login` (`src/app/(admin)/admin/login/page.tsx`):** Uses [`AdminLoginShell`](../src/components/admin/AdminLoginShell.tsx) modeled after official SMKC ERP visuals (omitting the 8-character password limit). User ID, Password, and Sign In remain visibly disabled; the dev preview workspace link renders only when `isDevelopmentFormPreviewEnabled()` returns `true`.
- **Server-Guarded Workspace Group (`src/app/(admin)/admin/(workspace)/layout.tsx` + all workspace `page.tsx` routes):** Enforces `export const dynamic = "force-dynamic"` and `isDevelopmentFormPreviewEnabled()` before serializing any admin data, returning [`AdminPreviewUnavailable`](../src/components/admin/AdminPreviewUnavailable.tsx) outside local development mode.
- **Active Workspace Routes (In-Memory Synchronized UI Preview):**
  - `/admin/dashboard` — Programme-aware dashboard (`AdminDashboardView`, `ProgrammeSelector`, `DashboardMetricCard`, `ApplicationStatusChart`, `CourseCapacityTable`) synchronized live with [`AdminMockStateProvider`](../src/components/admin/AdminMockStateProvider.tsx) across mock scrutiny actions without inflating total received application counts (`4`) or course capacity (`1,170`).
  - `/admin/programmes` — Configured Programme Master table (`ProgrammeMasterTable`).
  - `/admin/courses` — Searchable/filterable 19-Course Master (`CourseMasterView`) with read-only detail drawer preserving Excel order and original Marathi criteria.
  - `/admin/applications` — Searchable, filterable, sortable, paginated Applications Directory (`AdminApplicationsView` + `DataTable`) with filter/pagination/scroll state preservation on navigation, summary inspection drawer, and links to open scrutiny (`Scrutinize Application` / `View Application`).
  - `/admin/applications/[reference]` — Dedicated 10-section Application Detail & Scrutiny Workspace ([`AdminApplicationDetail`](../src/components/admin/AdminApplicationDetail.tsx)) guarded by `isDevelopmentFormPreviewEnabled()` (`notFound()` HTTP `404` for unknown references), supporting criteria/document verification controls, [`MockDocumentPreview`](../src/components/admin/MockDocumentPreview.tsx) watermarked dialog, dynamic [`ScrutinySummary`](../src/components/admin/ScrutinySummary.tsx), confirmation dialogs (`DecisionConfirmationDialog` + mandatory `RejectionReasonForm`), [`ApplicationDecisionHistory`](../src/components/admin/ApplicationDecisionHistory.tsx), and session-wide **Reset Demonstration**.
- **Deferred Placeholder Routes:** `/admin/reports`, `/admin/users`, and `/admin/settings` render [`AdminModulePlaceholder`](../src/components/admin/AdminModulePlaceholder.tsx) documenting Phase 2+ Oracle DB & RBAC dependencies.
- **Common Navigation Coverage & Sync Limitation:** [`GoToTop`](../src/components/common/GoToTop.tsx) mounts cleanly once in `(public)/layout.tsx` and once in `AdminWorkspaceShell.tsx`; [`BackNavigation`](../src/components/common/BackNavigation.tsx) enforces validated internal fallback paths across public/admin detail views while preserving locale and safe list state. Public `/track-application` intentionally retains canonical static sample records and does not synchronize temporary session-only admin decisions.
- **Confirmed Administrative Access Shortcut (`Alt + Shift + A`):** [`AdminKeyboardShortcut`](../src/components/public/AdminKeyboardShortcut.tsx) reads [`ADMIN_KEYBOARD_SHORTCUT`](../src/config/keyboard-shortcuts.config.ts) and mounts once in `src/app/(public)/layout.tsx`. Without displaying any visible Admin Login tab or button in public navigation, pressing exact **Alt + Shift + A** opens `/admin/login?lang=<activeLocale>` in a new browser tab (`_blank` with `noopener,noreferrer` opener isolation) while preserving active public page and form state. Repeated keydowns, text input targets, Marathi/OS IME composition events, and open modal dialogs are ignored, and server-side production/preview restrictions remain enforced.
