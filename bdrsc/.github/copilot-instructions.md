# GitHub Copilot — SMKC CRS integration rules

Read `docs/CRS_INTEGRATION_SPECIFICATION.md` and `docs/OPEN_DECISIONS_AND_TESTS.md` **before** editing the CRS feature. These instructions apply to any CRS code, SQL migration, worker, dashboard or tests.

## Non-negotiable guardrails

- Build **inside the existing Next.js ERP → Health Department**. Before making UI changes, **inspect actual routes, Health module, design system, auth/RBAC, DB layer, shared tables/forms, i18n, error patterns and tests**. Use existing components/styles and code conventions; do not invent a separate design or login.
- The current *live legacy Birth/Death database* is strictly read-only; **do not modify or migrate the original live schema**.
- New Unicode copies already exist in **Oracle schema `BD`**: `BD.BDBIRTHDET_CRS`, `BD.BDDEATHDET_CRS`, plus 16 supporting `_CRS` tables. Portal access to these replica data tables is **read-only**. Do not create duplicate ISM columns or change Unicode text back to legacy encoding.
- Use `reference/BD_CRS_SCHEMA_INVENTORY.csv` for **exact** table columns, Oracle types and nullable flags. Never guess field names. Birth has 88 columns and Death has 99.
- Three zones: Sangli, Miraj, Kupwad. Zone User sees/flags/submits only their authorized zone. **Enforce row-level zone authorization on the server for lists, counts, detail, flags, bulk selection and exports**; never trust client zone parameter.
- Users cannot change Birth/Death data. They can **mark Invalid (reason required)** or undo invalidation under an audited policy. **Not-flagged-invalid is default**; automated validation can separately block API submission.
- Zone User **submits selected records to an internal operator queue only**; this is **not** a CRS API call. The central API Operator may dispatch queued records through secure server-side workers.
- Batch selection must store a **frozen item list**, not only filters, and prevent duplicate active assignments and accidental resends. Re-check eligibility before API request.
- Report zone × Birth/Death × registration year × date; distinguish queued, attempted, API accepted, rejected, unknown, and **CRS portal verification**, which is **not available automatically** without evidence/integration.
- **Secrets/tokens:** Never paste from the raw CRS Postman collection or PDF into code, generated fixtures, git, public docs, `NEXT_PUBLIC_*`, logs or frontend. Ask authorized team to rotate shared material. Use a secrets manager and server-only env config.
- All generated API code must **sanitize/redact logs** and handle unknown outcomes without blind retries.

## Implementation discipline

1. First produce a short repo-inventory note: existing ERP routes, reusable UI components, RBAC functions, DB/Oracle client, job infrastructure, and test patterns. If unavailable, state the gap and avoid large changes.
2. Inspect deployed schema/rights: do **not** assume proposed operational tables exist. Add migrations only for **new operational** tables, not 18 existing replicas or live schema.
3. Establish approved `DIV_CODE` → zone map. Do not assume `DIV_CODE` numerically identifies a zone. Confirm actual registration identity uniqueness and historical status rules.
4. Use Oracle bind variables, server pagination, transactions, row locking/unique constraints, least privilege, and accessibility. Scope batch creation atomically.
5. Implement automated CRS mapping validation for birth/death; require official CRS registration-unit/user masters, reporting/form dates, and tested name/address transformations. Never invent missing data.
6. **Marathi language code 10** and English 1 come from the 14-Dec-2026 CRS reply. Gender 1/2/3; place 1=House,2=Hospital,3=Others provisionally, pending UAT confirmation for Death conflict.
7. Birth POST uses nested `data`; Death POST top-level `DEA_LE_*`. The provided Postman raw bodies contain comments/possible wrong field names. **Do not paste unvalidated JSON or stale tokens**. See sanitized `reference/POSTMAN_ENDPOINTS_NO_SECRETS.json`.
8. No real CRS requests in unit tests. Use mock HTTP, synthetic identities and sanitized fixture data. UAT with actual service only after explicit operational clearance and secure configuration.
9. Follow existing ERP deployment pattern; create a durable worker for large sends. `Send` in the UI schedules work, not a long-running browser request.
10. Add unit, integration, security and authorization tests for cross-zone access, invalid flags, double batches, job retries, encrypted payload and dashboard counts.

## Definition of done

A feature is incomplete unless: ERP UI consistency verified; unauthorized zone access rejected server-side; replica Birth/Death data unchanged; mutations audited only in operational tables; queue snapshot and duplicate prevention verified; no secret leak; CRS response classifications and reconciliation recorded; tests pass. If source details conflict, add an issue in `docs/OPEN_DECISIONS_AND_TESTS.md` rather than silently guessing.
