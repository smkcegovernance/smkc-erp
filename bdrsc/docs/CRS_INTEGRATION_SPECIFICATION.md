# SMKC Health Department — CRS Legacy Birth & Death Integration

**Status:** Implementation handover / requirements baseline  
**Project:** Sangli Miraj Kupwad Municipal Corporation (SMKC)  
**Application:** Existing Next.js ERP → Health Department → CRS Integration  
**Database:** Oracle 12c; integration schema `BD`  
**Audience:** GitHub Copilot coding agent, SMKC development and health-department reviewers  
**Document date:** 18 December 2026

> **Scope and source hierarchy:** This document consolidates user-confirmed workflow decisions and the supplied files. The current implementation repository was **not provided or inspected**: actual ERP routes/components, authentication, ORM, deployment and UI standards must be discovered in that repository before coding. PDF/Postman examples are integration references, **not** proof of successful API tests or authoritative current production values. Keep credentials out of code, tickets, documentation and logs.

## 1. Mandatory project decisions — DO NOT reinterpret

1. **Module, not a standalone app.** Implement inside the **existing Next.js ERP**, under **Health Department → CRS Integration**. Reuse its existing layout, design tokens, typography, forms, data grid, navigation, roles, auth/session, logging, i18n conventions, API layering, and test infrastructure. Do not introduce a new UI kit or separate .NET portal unless specifically authorized.
2. **Production SMKC Birth/Death tables remain untouched.** No migrations, triggers, columns, backfills, writes, or schema changes in the live legacy database. The already-created Unicode replica is **separate**.
3. **Integration database:** All 18 `_CRS` tables are in Oracle schema `BD` (e.g., `BD.BDBIRTHDET_CRS`, `BD.BDDEATHDET_CRS`). They contain converted Unicode values directly in existing fields, **not** paired legacy/Unicode columns. The ERP must not edit the replicated birth/death/master records.
4. **Data is valid by default for operator review**, meaning *not user-invalidated*. It is **not** automatically API-eligible: automated checks (mandatory fields, mappings, acceptable codes, status rules, duplicates, CRS constraints, etc.) must pass.
5. **Zone ownership:** Sangli, Miraj, Kupwad. Zone users can view, mark invalid, and submit only records belonging to their authorized zone(s). The server must enforce this for every query/action and for bulk operations; do not trust client-sent zone IDs.
6. **No record editing in the portal.** Zone users can only mark/unmark Invalid and record reasons; record data are read-only. Store all verification decisions in *new operational tables* with append-only audit history, not in `BDBIRTHDET_CRS` or `BDDEATHDET_CRS`.
7. **Two-step handoff:** Zone User selects records and **submits to central API Operator queue**. This action **does not call CRS**. Only API Operator may authorize dispatch of queued records to CRS.
8. **Year-wise flow and filters:** Zone, Birth/Death, registration year, division/ward when mapped, registration date range, registration number, validation state, queue state, API state. Exact eligible set must be captured per batch (not just a date/zone query).
9. **Tracking:** Zone × Birth/Death × registration year and day-wise summaries; selected, invalid, system-blocked, queued, dispatched, API-accepted, rejected, retry/uncertain, and subsequently CRS-verified where proven by evidence.
10. **API success is not final CRS verification.** The reported workflow has a separate CRS-side user verification step; the supplied API documentation does not provide a definitive status-query interface. Treat final verification as `UNKNOWN`/`PENDING_EXTERNAL_VERIFICATION` until an authorized source confirms it. Never fabricate verification status.
11. **Use UAT first.** UAT IP allowlisting is acknowledged by CRS but end-to-end connectivity is not demonstrated by the supplied material. Production access is not confirmed.
12. **Secrets:** The provided Postman collection and API PDF contain sensitive credentials/tokens. Do not commit them raw. Rotate/replace shared credentials with approved CRS team, use secrets manager/server-only environment variables. Never embed keys in Next.js client code or web pages.

## 2. Confirmed inputs, provenance and unknowns

| Input | Observed | Limitation / next validation |
|---|---|---|
| `BD All Tables CRS(1).xlsx` | 19 sheets: first index + 18 `_CRS` table sheets; 387 total columns; Birth 88, Death 99 | Shows **column metadata**, not data migration success, indexes, FK/PK constraints, zone-to-division mapping or actual record counts. |
| `BD All Tables.xlsx` | Original legacy schema sheet metadata; 18 tables | Use for structural comparison only. |
| `api_data.pdf` v1.1 (03 Dec 2025) | Birth and Death API field descriptions, authentication/encryption, response rules | Some contradictory date/place details and state-specific examples; verify with CRS when they conflict. |
| UAT Postman JSON from CRS | Token request + Birth request + Death request endpoints; representative payloads | Contains credentials/tokens and **comments inside JSON raw text**, plus sample fields that do not exactly match PDF spellings. Sanitize and normalize before use. No recorded responses. |
| CRS reply (14 Dec 2026) | States UAT server IPs whitelisted; code masters: gender 1/2/3, language English=1/Marathi=10, place House=1/Hospital=2/Others=3 | Does not demonstrate connectivity; verify separate Birth/Death place code by live approved UAT test before launch. |
| Existing ERP codebase | Not supplied | **Mandatory repository-inspection gate** before UI/API coding: discover architecture, conventions, health module and auth. |
| SMKC approved network detail | Public static outbound IP stated: `61.0.40.206`; domain `smkc.gov.in` | Confirm current egress IP from actual integration worker. Domain/IP allowlisting are distinct; do not assume production whitelisted. |

### 2.1 Replicated `BD` schema tables (all exist in workbook)

| Table | Columns | Primary purpose |
|---|---:|---|
| `BDBIRTHDET_CRS` | 88 | Birth records |
| `BDDEATHDET_CRS` | 99 | Death records |
| `BDHOSPITALDET_CRS` | 18 | Hospital/institution master |
| `BDSTATEDET_CRS` | 12 | State master |
| `BDTOWNDET_CRS` | 14 | Town master |
| `BDRELIGIONDET_CRS` | 12 | Religion master |
| `BDOCCUPATIONDET_CRS` | 12 | Occupation master |
| `BDEDUCATIONDET_CRS` | 12 | Education master |
| `BDDOCUMENT_CRS` | 4 | Document metadata/master |
| `BDDIVISIONDET_CRS` | 12 | Division master |
| `BDDISTRICTDET_CRS` | 13 | District master |
| `BDDISEASEDET_CRS` | 16 | Disease master |
| `BDDEPTUSRDET_CRS` | 13 | Department/user association master |
| `BDDELMETHODDET_CRS` | 12 | Delivery method master |
| `BDDELATTENDTYPEDET_CRS` | 12 | Delivery attendant type master |
| `BDDATTENDATDET_CRS` | 12 | Death attendant master |
| `BDCREMATORIUMDET_CRS` | 14 | Crematorium master |
| `BDBIRTHTYPEDET_CRS` | 12 | Birth type master |
| **Total** | **387** | |

The authoritative per-column types/nullability are exported without modification in `reference/BD_CRS_SCHEMA_INVENTORY.csv`. Do **not** guess table names/columns or automatically create these replica tables—they already exist per project statement. Verify database metadata and grants before using them. The workbook has `NVARCHAR2(2000)` for many local-language columns; its presence does not by itself prove conversion correctness or absence of truncation.

### 2.2 Actual record identity and zone mapping

- **Birth identity candidate**: `(ULB_CODE, DIV_CODE, BD_REGYR, BTYPE_CODE, BD_REGNO)`. **Death identity candidate**: `(ULB_CODE, DIV_CODE, DD_REGYR, DD_REGNO)`. Confirm actual uniqueness with source data before creating constraints on queue/verification. Historical corrections/duplicates may require an immutable internal surrogate/reference.
- Both transaction tables have `ULB_CODE`, `DIV_CODE`, and their registration year columns; `BDDIVISIONDET_CRS` maps `ULB_CODE`, `DIV_CODE`, `DIV_NAME`. **The relationship of these divisions to the three zones is not documented**, so obtain a sign-off `DIV_CODE` → Sangli/Miraj/Kupwad mapping. Do not infer from names or code sequences.
- `BDDEPTUSRDET_CRS` is a legacy department-user mapping, **not automatically** the ERP's authenticated user table nor the CRS registrar-user master. Reuse ERP identity and derive zone access from authoritative ERP RBAC data.
- Confirm status semantics for `STATUS`, `ESTATUS`, `V_FLAG`, duplicate flags, cancellations and historical corrections before deciding the migration population.

## 3. Target architecture

```text
Existing legacy BD database (read-only extraction performed outside ERP; never modified)
                │
                ▼
New Oracle database, schema BD: 18 *_CRS Unicode replica tables (read-only from ERP)
                │
                ├── Approved lookup / zone / CRS master mappings
                ▼
Existing Next.js ERP → Health Department → CRS Integration module
  • Zone User: scoped filters → view record → mark invalid if necessary
  • select eligible records → submit selected IDs to central batch queue
  • API Operator: inspect zone/type/year/day dashboard → dispatch batch
                │
                ▼
Server-side durable worker / job processor (not browser request)
  • revalidate eligibility, prepare payload, acquire token, encrypt keys,
    send CRS API, record per-record response/retry reconciliation
                │
                ▼
CRS UAT / Production gateway → CRS-side verification (separate, evidence-based)
```

**Do not run large uploads in a Next.js request timeout.** A user click creates an authorized dispatch request; a durable worker performs bounded, restart-safe work. Reuse existing job/queue infrastructure if available; choose implementation after repo inspection.

## 4. Actors, authorization and user journey

| Actor | Read | Flag invalid/restore | Submit to operator | Dispatch CRS | Configuration/reporting |
|---|---|---|---|---|---|
| Zone User | Own zone(s) only | Own zone(s), if not frozen/sent | Own zone(s), eligible records | **No** | Own zone summaries |
| API Operator | Authorized all zones | No | No | **Yes** | Cross-zone queue, detailed transfer logs |
| Health Supervisor (if existing role) | Assigned department/zone scope | Policy-dependent, not assumed | Policy-dependent | No unless explicitly granted | Department reports |
| ERP Admin | Limited to permission necessity | No record-edit rights by default | No | Not automatically | RBAC/config maintenance + audit |

- Reuse existing ERP login, permissions, navigation and session. Never grant CRS rights merely because a user is an ERP administrator.
- Enforce `user_allowed_zones` server-side on **counts, lists, detail, actions, export, and batch detail**. Take zone from authoritative mapping/ERP session, not from untrusted URL/query parameters.
- `VALID` is implicit when **no active invalid flag** exists; its UI label should say **“Not flagged invalid”** or similar to avoid promising comprehensive correctness.
- Reasons are mandatory when flagging Invalid; record original immutable record ID, reason code/text, actor, timestamp, prior decision, and a durable audit trail. Reversal must be authorized and audited. For queued/in-flight/accepted records, prevent unsafe changes; define exception/cancel policy.
- Provide clear read-only record detail with English and Marathi names, registration identity, dates, institution, address, original master codes and mapped CRS fields (where available); mask UID/contact details appropriately.

## 5. UI screens (match existing ERP)

**Before coding**, the agent must inspect `/app`, `/pages`, health department routes, shared `components`, styles, table/filter controls, typography, loading/error/empty states, existing RBAC hooks and API patterns in the **real repo**. Follow what exists; screenshots/approval simulation are *workflow references only*, not design authority. If repository cannot be inspected, implement no visual assumptions and report the missing context.

1. **Health → CRS Overview:** summary per zone (Sangli/Miraj/Kupwad), Birth vs Death, registration year, today vs selected period; status KPI definitions shown and audited.
2. **Zone Record Verification:** zone locked to authorization (multiple zones only if user assigned); record type, registration year, registration date range, division/ward, registration number/name search, invalid/system-blocked/queued/sent status; server pagination and stable sort; view record; mark Invalid with reason; explicitly audited restore.
3. **Selection & submit:** row checkboxes, select page or select *all eligible matching filter* through server-resolved selection snapshot (never assume a browser page equals full result set); clear eligible/blocked counts; confirmation containing zone(s), type, year(s), exact count; create batch and details atomically. Restrict one batch to one zone + record type + registration year by default; split mixed selections into clear sub-batches.
4. **API Operator Queue:** submitted batches with zone/type/year, submitted by/time, selected count, eligible vs blocked recheck, dispatchable count, statuses, select batch, dispatch with confirmation; no Birth/Death edit control.
5. **API Job Progress & Logs:** submission attempts, response codes, redacted reasons, job progress, retries, unknown outcomes, app reference where returned. Provide filters and downloadable CSV, excluding credentials and unmasked UID/PII.
6. **Reports:** daily counts with definitions, zone × type × year breakdowns, invalid reasons, reconciliation of total staged/eligible/queued/attempted/API accepted/API rejected/CRS verified (external only).
7. **Admin mappings (optional, only with permission):** zone mapping, CRS unit and registrar mappings, CRS code maps, connectivity health—separate from record contents.

Suggested *logical* routes only, **adapt to the repo's route conventions**: `health/crs`, `health/crs/records`, `health/crs/queue`, `health/crs/jobs`, `health/crs/reports`, `health/crs/mappings`. Do not create parallel navigation or authentication.

## 6. Record lifecycle, queuing and API semantics

### 6.1 Distinct state dimensions

Do **not** conflate verification with queue or CRS result; represent independently:

- **Operator decision:** `NOT_FLAGGED` (default), `INVALID` (with reason). An optional `RESTORED` audit event returns to `NOT_FLAGGED`.
- **System eligibility:** `ELIGIBLE`, `BLOCKED`, `MAPPING_PENDING`, `UNKNOWN` with machine-readable reasons. Recompute on changing mappings/source version/before dispatch.
- **Queue lifecycle:** `NOT_QUEUED`, `QUEUED`, `ON_HOLD`, `DISPATCH_REQUESTED`, `IN_PROGRESS`, `COMPLETE`, `PARTIAL`, `CANCELLED`.
- **Per-record API lifecycle:** `NOT_ATTEMPTED`, `SENDING`, `ACCEPTED`, `REJECTED`, `TRANSIENT_FAILED`, `OUTCOME_UNKNOWN`. `ACCEPTED` here means response-confirmed API acceptance, **not** final CRS verification.
- **CRS-side verification:** `NOT_AVAILABLE`, `PENDING_EXTERNAL_VERIFICATION`, `VERIFIED_EXTERNAL`, `REJECTED_EXTERNAL`; require documented source/evidence and reviewer/time.

### 6.2 Important invariants

- Create a *snapshot* list of record IDs for each batch in a `BATCH_DETAIL` table; a filter expression alone is insufficient.
- Unique active assignment of a given source record to an initial-submission batch. Prevent race conditions with database transaction/locking and a deterministic identity.
- Zone User `Submit` must **never** call CRS. API Operator `Send` triggers durable dispatch only after server-side authorization and re-validation.
- When an operator marks a record Invalid before dispatch, its queue item must be held/removed safely; log this and prevent dispatch. No re-marking after accepted unless separately approved corrective workflow.
- Before each API attempt, recheck zone eligibility, operator-invalid flag, automated validation, CRS master mappings, and duplicate/previous-success status.
- Keep per-attempt history and exponential backoff for confirmed transient failures. If the network times out after a request may have reached CRS, set `OUTCOME_UNKNOWN` and **reconcile first**; do not blind-retry and create duplicate records.
- Use per-record stable correlation ID; lock records during worker send. Redact sensitive response/body content from logs.
- Local time for department dashboard: **Asia/Kolkata**. Persist timestamps UTC with explicit timezone display. `Sent Today` counts attempts initiated on local calendar date; `Accepted Today` counts acceptance events on local calendar date. Do not mix event date/registration date with operation date.
- CRS PDF mentions preferred **production processing 12:00 AM–07:00 AM IST**. Support scheduling/hold-until-window for production pending team policy; allow API Operator to queue in working hours.

### 6.3 Data integrity and reconciliation

For each zone/type/year: `candidate = invalid + system_blocked_noninvalid + eligible` only if categories are mutually exclusive; separately show queued/accepted as *subsets* or state transitions. Never sum intersecting statuses. Reconcile initial source and Unicode replica counts, composite IDs, local-language sample text, null rates, last migration date and accepted response totals. Define export row caps and retention policy.

## 7. Proposed operational tables under `BD` (design, not yet created)

Use Oracle-native types, constraints, indexes and migrations. **First inventory any already-created operational tables; do not duplicate them.** These are *logical designs*, not a claim that such tables exist:

| Proposed table | Critical columns / purpose |
|---|---|
| `BD.CRS_ZONE_MASTER` | `ZONE_ID`, `ZONE_NAME`, `IS_ACTIVE` (Sangli/Miraj/Kupwad) |
| `BD.CRS_ZONE_DIVISION_MAP` | zone → `(ULB_CODE,DIV_CODE)` effective-dated mapping, approved by Health Dept |
| `BD.CRS_CRS_MASTER_MAP` | CRS code crosswalk: gender/place/language/location/hospital and reference version/source |
| `BD.CRS_REG_UNIT_MAP` | `(ULB_CODE,DIV_CODE,...)` → CRS registration-unit ID and authorized registrar-user ID; effective dates/active status |
| `BD.CRS_FIELD_MAP` | source column / transformation / CRS property / field requiredness / mapping status |
| `BD.CRS_RECORD_FLAG` | current invalid flag by `RECORD_TYPE` + stable `SOURCE_RECORD_KEY`; reference to last event |
| `BD.CRS_RECORD_FLAG_AUDIT` | append-only invalid/restore decisions, user, reason, time, source state |
| `BD.CRS_BATCH` | batch ID, zone, type, registration year, submitted by/time, status, selected count |
| `BD.CRS_BATCH_DETAIL` | batch ID + stable source record identity, frozen selection and state |
| `BD.CRS_DISPATCH_JOB` | operator-triggered job, requested time/window, lease/heartbeat, job status |
| `BD.CRS_API_ATTEMPT` | per-record attempt, job/batch, timestamps, result, redacted failure code, CRS reference, correlation ID |
| `BD.CRS_CRS_RECONCILIATION` | subsequent verification evidence/status, confirmation time, external actor (if available) |
| `BD.CRS_API_CONFIGURATION` | environment, nonsecret URLs and secret **references only**, retry/window settings |

**Do not fix table count at 28/another number upfront.** Prefer reuse of existing ERP user-zone mapping and shared audit infrastructure. Split/merge operational tables based on actual repo and Oracle schema after inspection; preserve critical invariants. Secrets must never be stored in this table in plaintext.

### 7.1 Constraints and DB roles

- Read-only Oracle account for 18 `_CRS` replica tables from the ERP runtime; separate narrowly privileged account/package for operational writes. Avoid blanket `GRANT UPDATE ON BD.BDBIRTHDET_CRS`.
- PK and unique composite keys on operational entities. Use suitable CLOB for large redacted diagnostics and identity hashes where necessary. Never persist plaintext passwords/tokens.
- Oracle queries must be bound/parameterized; do not interpolate year, zone, search, column names or sort keys from user input. Use allowlisted sort columns.
- Index key access patterns, e.g. `(ULB_CODE,DIV_CODE,BD_REGYR,BD_REGNO)` and death equivalent (verify actual uniqueness) plus queue/status/created_at and batch foreign keys. Index addition to replicated tables requires planned authorization—do not assume permission.
- For general record fields, source columns retain workbook types. Unicode converted `NVARCHAR2` fields remain as already created; do not add legacy duplicates. API payload can be constructed server-side or staged in operational tables as needed; it need not duplicate every API field in replica tables.

## 8. CRS integration contract and known risks

### 8.1 UAT endpoints supplied in sanitized metadata

| Purpose | HTTP | Endpoint |
|---|---|---|
| OAuth2 token | POST | `https://uatcrsapi.census.gov.in/oauth2/token` |
| Birth digitization | POST | `https://uat.crsorgi.gov.in/crs-uat/0.0.1/state-integration/digitisation_birth` |
| Death digitization | POST | `https://uatcrsapi.census.gov.in/apim/crs-uat/0.0.1/state-integration/digitisation_death` |

Token: `client_credentials` with Basic auth; Birth/Death Bearer auth. Keep token server side; renew on expiry. `STATE_KEY` and `AUTHKEY` encryption is specified by CRS (AES-CTR in PDF); obtain *current* active secrets and security-approved implementation. **Do not copy raw credentials or tokens from provided PDF/Postman into repository.** Use existing Node/Next.js back-end or dedicated worker, not browser calls. Protect logs, request traces, and crash dumps. Do not expose a proxy permitting arbitrary URLs.

### 8.2 CRS fields needing deliberate enrichment

| Birth API field(s) | Primary candidate / rule |
|---|---|
| `REGISTRATION_NO`, `REGISTRATION_DATE` | `BD_REGNO`, `BD_REGDT` plus year/unit-specific formatting—**confirm exact CRS required registration identifier** |
| `DOB`, `GENDER` | `BD_CHLDDOB`, `BD_CHLDSEX`; map to CRS gender master |
| child/father/mother `*_FNAME`, `*_MNAME`, `*_LNAME`, `*_SL` | `BD_CHLDNAME`, `BD_CHLDNAMELL`, `BD_FATNAME`, `BD_FATNAMELL`, `BD_MOTNAME`, `BD_MOTNAMELL`; **do not blindly split full names**; approved logic + exception flags |
| `BIRTH_PLACE_TYPE` | `BD_PLACE`, possible hospital mapping; verify local value semantics |
| birth/present/permanent/informant address | relevant `BD_BIRADDR*`, `BD_FATADDR*`, `BD_DBIRADDR*`, `INFOR_ADDR*`; semantically verify before mapping |
| `REPORTING_DATE`, `FORM_NO`, `REGISTRATION_UNIT_ID`, `REGISTRAR_USER_ID` | verified original form/receipt registers + official CRS unit/user masters; cannot invent |
| `PRIMARY_LANGUAGE`, `SECONDARY_LANGUAGE` | English=1, Marathi=10 from CRS email; validate current CRS policy |
| UID fields | optional/conditional per API, only if lawfully available; never fabricate, mask logs |

| Death API field(s) | Primary candidate / rule |
|---|---|
| `DEA_LE_REG_NO`, `DEA_LE_REGISTRATION_DATE` | `DD_REGNO`, `DD_REGDT` + approved formatting |
| `DEA_LE_DOD`, `DEA_LE_SEX` | `DD_DEATHDT`, `DD_PERSEX` mapped to gender master |
| deceased/father/mother `*_FNAME`, `*_MNAME`, `*_LNAME`, `*_SL` | `DD_PERNAME`, `DD_PERNAMELL`, etc.; approve separation algorithm/exceptions |
| `DEA_LE_DEATH_PLACE`, death/current/permanent address | `DD_PLACE`, `DD_DEATHADDR*`, `DD_PERADDR*`, `DD_DURINGDTADDR*`; verify semantic meaning and whether hospital belongs to unit |
| `DEA_LE_FORM_NO`, `DEA_LE_REPORTING`, `DEA_LE_REG_UNIT`, `DEA_LE_USER_ID` | supplementary verified source and official CRS masters; do not substitute audit dates/form numbers without approval |
| `DEA_LE_AGE_IN_*` | `DD_AGEVALUE`, `AGE_MNTHS`, `AGE_DAYS`, `AGE_HRS`, `AGE_MINS`; validate units and CRS age rules |
| `DEA_LE_PRIMARY_LANG`, `DEA_LE_SECONDARY_LANG` | English=1 / Marathi=10 (CRS email) |
| UID/marriage/spouse fields | only if source exists and rule permits; married/spouse age validation in PDF requires attention |

The PDF explicitly specifies `PRESENT_ADDR_IN_INDIA` and `PERM_ADDR_IN_INDIA` mandatory for Birth; old-place-of-birth address strings mandatory in its field table. Death PDF requires registration/reporting/form/deceased first name, place, date, unit, and both language codes. For precise requiredness, use *field catalog derived from PDF* plus signed-off API UAT validation. See `docs/OPEN_DECISIONS_AND_TESTS.md`.

### 8.3 Official CRS codes from 14 Dec 2026 reply

| Classification | CRS code | Meaning |
|---|---:|---|
| Gender | 1 | Male |
| Gender | 2 | Female |
| Gender | 3 | Transgender Person |
| Language | 1 | English |
| Language | 10 | Marathi |
| Place | 1 | House |
| Place | 2 | Hospital / Institution |
| Place | 3 | Others |

The supplied Postman Birth example has Gujarati (`SECONDARY_LANGUAGE=7`) and Gujarat-specific sample names/IDs; **do not treat those as Maharashtra defaults**. The PDF has an inconsistent Death place mapping in parts: follow the newer email as preliminary guidance and confirm with CRS UAT response/technical acknowledgment. The Postman Birth raw payload is **not valid strict JSON as-is** (inline `//` comments), and contains field-name discrepancies such as a flag suffix; correct/verify explicitly rather than blindly sending it.

### 8.4 JSON/body notes

- Birth payload has top-level encrypted `STATE_KEY`, `AUTHKEY`, and a nested `data` object.
- Death example has top-level encrypted `STATE_KEY`, `AUTHKEY`, and `DEA_LE_*` fields without a `data` wrapper.
- Do **not** normalize both endpoints into a shared shape without checking their official contracts.
- Validate date serialization `YYYY-MM-DD`, gender/place code integers, Unicode Marathi, per-field null/blank semantics, and acceptable name/address formatting.
- `HTTP 200`/API success is only gateway/service acceptance; retain response app reference if present and distinguish external CRS-side verification.

## 9. Network, environment, secrets, and operations

- CRS email: UAT server IPs allowlisted on CRS side; SMKC public static IP/domain from request: `61.0.40.206`, `smkc.gov.in`. **Verify actual outbound egress IP** from job worker. A domain is not necessarily egress IP. UAT success/production approval must not be presumed.
- UAT first. Test DNS, TLS, outbound 443, token request, an approved test Birth record, approved test Death record. Capture sanitized status/latency/error without exposing PII or tokens. Confirm official CRS contact approves test records.
- No CRS credentials in Git, frontend `NEXT_PUBLIC_*`, browser localStorage, repo examples, Postman exports, screenshots, or CI output. Use secrets manager, approved rotation, RBAC; avoid stale bearer tokens in examples.
- Set connection/request timeouts, outbound allowlist (CRS hosts only), and idempotent job processing; sanitize any forwarded headers, enforce CSRF strategy consistent with ERP, rate limiting and audit.
- Schedule production sending within 00:00–07:00 IST unless CRS explicitly authorizes otherwise. A user may queue a batch during the day; dispatcher respects window.
- Define retry policy for 429/5xx/network errors; classify non-retriable 4xx; unknown outcome requires reconciliation—not auto-resubmit.
- Backup new database and operational tables, establish retention/legal requirements, least-privilege access, audit protections, and disaster recovery.

## 10. Build order / gates

**Gate 0: Repo recon** — Identify existing Next.js version/router, ERP shell, Health module, auth/RBAC, UI components, DB layer, background-worker patterns, testing, deployment. Inventory existing BD schema/grants; record uncertainty. **Do not code new visual patterns before this step.**

**Gate 1: Database/reconciliation** — Confirm 18 replica tables, actual row counts, sample Unicode, corrected fields/lengths, original source identity and statuses, indexes, existing operational infrastructure. Confirm zone map with Health Dept.

**Gate 2: CRS mappings** — Obtain official CRS registration-unit and user master IDs, form/reporting-date source, full field mapping, master values, conditional validations and Death place clarification. Build automated validators and snapshot fixtures with synthetic/mock data.

**Gate 3: Read-only ERP pages** — Health navigation and role-scoped year/zone lists, counts, details, filters and exports. Prove server authorization and no modification of replica tables.

**Gate 4: Invalid flags and central queue** — Audit events, reversals, selection, atomic batch header/details, duplicate prevention, operator queue, reconciliation invariants.

**Gate 5: Worker and UAT** — Secure token/encryption, server-side sender, retries/uncertain outcomes, API attempt logs, confirm network allowlist, run authorized controlled UAT.

**Gate 6: Reporting and signoff** — Daily/zone/type/year charts, record-level log search, export, security and accessibility tests, error handling, UAT sign-off, production clearance plan.

## 11. Acceptance criteria (must be automated wherever possible)

- No SQL DDL/DML on the *original live* tables; no ERP mutation of any of the 18 replica `BD.*_CRS` record contents.
- Every source record is either not flagged invalid or explicitly flagged with auditable reason; automatic invalidity/block reason does not silently overwrite human decision.
- Each Zone User cannot access or submit any other zone's records, even by altering URLs, request bodies or CSV export parameters.
- No record can be included in two concurrently active initial batches or unintentionally sent twice; retry/unknown outcome handling tested.
- API Operator has centralized queue for all three zones and Birth/Death; only operator dispatches.
- A selected batch contains *exact immutable list of record identities* and audit of who/when/why.
- All dashboards use real database values; daily dates defined in Asia/Kolkata; accepted vs final CRS verified are distinct.
- English/Marathi render as proper Unicode; actual migration quality sampled/verified with Health Dept.
- No secrets/UIDs in logs/exports/SPA or Git, UAT and production environments separated, no hardcoded Postman tokens.
- API connectivity, Birth/Death behavior and any field discrepancies verified in UAT with recorded sanitized evidence before production.
- UI conforms to existing ERP design conventions and is navigable under Health Department.

## 12. Out of scope unless later approved

- Editing/correcting original or Unicode Birth/Death data from this ERP module.
- Direct CRUD on the legacy live database.
- Automated final CRS portal approval or user impersonation; API spec has no such permission/interface.
- Public exposure of Oracle/worker, independent login system, separate .NET project, or a new custom ERP design system.
- Actual mass migration or production upload before signed-off mapping, UAT and approvals.

## 13. Reference files to keep outside Git when sensitive

- `BD All Tables CRS(1).xlsx` — the **latest** replica schema workbook.
- `BD All Tables.xlsx` — original comparison workbook.
- `api_data.pdf` — CRS API Specification v1.1.
- `UAT - Digitaization_legacy_data_for_Maharashtra.postman_collection.json` — **sensitive; never commit raw**.
- CRS acknowledgment email dated 14 December 2026 — UAT whitelist and code masters.
- `SMKC_CRS_Approval_Simulation.html` — optional approved workflow demonstration only, not a UI styling source of truth.

The handover package includes a **sanitized endpoint inventory** and **complete CSV column inventory** so Copilot can work without requiring live secrets or duplicating the spreadsheet.
