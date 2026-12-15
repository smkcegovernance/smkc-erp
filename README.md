# SMKC e-Participation (`महानगरपालिका नागरिक सहभाग पोर्टल`)

Official municipal citizen participation and online application portal for **Sangli, Miraj & Kupwad City Municipal Corporation (SMKC)** — initially supporting the **Women's Skill Training Programme (`महिला कौशल्य प्रशिक्षण कार्यक्रम`)** under the Women and Child Development Department / Social Development Department, and architected for future municipal competitions, training schemes, and public initiatives.

> **Current Phase:** Phase 4B — External API Server Development (`services/smkc-api-server/`) + Oracle 12c Database Implementation *(Pending Dev/Test Oracle Environment Verification)*.  
> **Approved Architecture:** `Citizen/Admin Browser` → `SMKC e-Participation Next.js Portal` → `HTTPS/JSON (/api/v1)` → `Separate SMKC e-Participation API Server` (`services/smkc-api-server/`, `oracledb`) → `Oracle Database 12c`.  
> Portal-to-API integration (`Phase 4C`), live Oracle schema execution, real citizen registration/OTP, and deployment remain **disabled / deferred** until Phase 4B review and Oracle Dev/Test access.

---

## Technology Stack & Runtime Versions

| Component | Selected Version | Notes |
| --- | --- | --- |
| Next.js (App Router) | `16.4.6` | Requires Node.js `>=20.9.0` |
| React / React DOM | `19.3.1` | Server-first components with minimal client islands |
| TypeScript | `^5.9.3` | Strict mode (`strict: true`, `noUncheckedIndexedAccess: true`) |
| ESLint / `eslint-config-next` | `^9.39.5` / `16.4.6` | Flat config (`core-web-vitals` + `typescript`) |
| Node.js (Verified Local) | `v24.12.0` | **Do not assume SMKC production servers run Node 20/24 — verify before deployment** |
| Database (Phase 4A/4B) | Oracle Database 12c | Accessed **only** by the separate External API Server (never directly from Next.js) |

---

## Project Structure

```text
smkc-e-participation/ (workspace root)
├── references/             # Official source Excel & project reference documents
├── docs/                   # 12 architecture, business rules, data & decision docs
├── public/                 # Static public assets only (images, logos, icons) — NO applicant docs
├── src/
│   ├── app/
│   │   ├── (public)/       # Public citizen portal routes (/, /apply, /courses/[slug], /apply/[slug], /application/success, /track-application)
│   │   ├── (admin)/        # Guarded Phase 1.7 Admin Portal & Application Scrutiny UI preview routes (/admin/login, /admin/dashboard, /admin/applications/[reference], etc.)
│   │   └── api/            # Next.js Route Handlers (/api/health active in Phase 0)
│   ├── components/         # common/, public/, admin/, forms/
│   ├── modules/            # Future domain module boundaries
│   ├── config/             # App config, programme config, navigation, validated Excel course master data
│   ├── services/           # Future business logic / service layer
│   ├── repositories/       # Future data access / repository layer
│   ├── validations/        # Future server & shared validation schemas
│   ├── types/              # Strict TypeScript domain & i18n interfaces
│   ├── translations/       # Bilingual Marathi (mr.json) and English (en.json) dictionaries
│   ├── mocks/              # Future non-PII mock data (Phase 1)
│   ├── lib/                # Server-only DB placeholder, auth, documents, utils
│   └── styles/             # Global CSS & CSS Modules
├── database/               # Future Oracle schema, migrations & seed scripts
├── scripts/                # Repeatable Excel extraction & validation scripts
├── tests/                  # Automated unit/integrity tests (Node test runner)
├── AGENTS.md               # Persistent AI development guidelines (natively read by Antigravity)
└── .env.example            # Server/client env template without secrets
```

---

## Available Scripts

> On Windows PowerShell where `.ps1` script execution is restricted, run `npm.cmd` instead of `npm`.

- `npm run dev` — Start local development server (`http://localhost:3000`)
- `npm run build` — Run production Next.js build
- `npm run start` — Start production Next.js server
- `npm run typecheck` — Run strict TypeScript check (`tsc --noEmit`)
- `npm run lint` — Run ESLint (`eslint .`)
- `npm run courses:extract` — Re-extract course data from `references/Kaushalya_Prashikshan_Course_Criteria.xlsx`
- `npm run courses:validate` — Independently validate `src/config/courses.generated.json` & translations against Excel
- `npm test` — Run Node test suite (`node --test`)

---

## Vercel Deployment

Import the repository
[`smkcegovernance/smkc-eparticipation`](https://github.com/smkcegovernance/smkc-eparticipation)
as a Next.js project and use these settings:

| Setting | Value |
| --- | --- |
| Framework Preset | `Next.js` |
| Root Directory | Repository root (`.`) |
| Build Command | `npm run build` |
| Install Command | `npm install` |
| Node.js Version | `20.x` or later |

Do not set the Root Directory to `SMKC e-Participation` in the Vercel
`smkc-eparticipation` repository. That folder name belongs only to the outer
multi-project ERP repository and is not present in this deployment repository.

Configure these server-side environment variables in Vercel:

```text
SMKC_PORTAL_DATA_MODE=external-api
EXTERNAL_API_BASE_URL=https://<your-apismkc-api-host>
EXTERNAL_API_TIMEOUT_MS=8000
EXTERNAL_API_PORTAL_CLIENT_ID=<portal-client-id>
EXTERNAL_API_PORTAL_CLIENT_SECRET=<portal-client-secret>
NEXT_PUBLIC_APP_NAME=SMKC e-Participation
NEXT_PUBLIC_DEFAULT_LOCALE=mr
```

After saving environment variables, use **Redeploy** with the latest Git
commit. Do not reuse an earlier deployment containing an incorrect framework
or output configuration.

---

## Documentation Index

All detailed documentation is maintained under [`docs/`](docs/):

1. [01 — Project Requirements](docs/01-project-requirements.md)
2. [02 — System Architecture](docs/02-system-architecture.md)
3. [03 — Business Rules](docs/03-business-rules.md)
4. [04 — Website Architecture](docs/04-website-architecture.md)
5. [05 — Course Master Data](docs/05-course-master-data.md)
6. [06 — Application Form Design](docs/06-application-form-design.md)
7. [07 — UI/UX Guidelines](docs/07-ui-ux-guidelines.md)
8. [08 — Database Design](docs/08-database-design.md)
9. [09 — API Contracts](docs/09-api-contracts.md)
10. [10 — Development Roadmap](docs/10-development-roadmap.md)
11. [11 — Development Progress](docs/11-development-progress.md)
12. [12 — Pending Decisions](docs/12-pending-decisions.md)
