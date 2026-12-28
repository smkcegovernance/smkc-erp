# Copy-paste task for GitHub Copilot Agent

We are implementing **SMKC Health Department → CRS Birth & Death Legacy Integration** inside our existing **Next.js ERP**. Read `.github/copilot-instructions.md`, `docs/CRS_INTEGRATION_SPECIFICATION.md`, `docs/OPEN_DECISIONS_AND_TESTS.md` and `reference/BD_CRS_SCHEMA_INVENTORY.csv` in full before edits.

**Start with analysis only. Do not change code yet.**

1. Inspect this actual repository: Next.js version, App/Pages router, Health Department routes/menus, visual patterns, tables, filters, auth/roles, Oracle connectivity, existing queue/job services, tests and deployment. Output a concise **reuse plan** with file paths and the exact existing components to use. Match the ERP UI, not a newly designed portal.
2. Confirm that new Unicode Oracle schema `BD` has **18 `_CRS` replicated tables**, and that our Birth (`BDBIRTHDET_CRS`) and Death (`BDDEATHDET_CRS`) data are always **read-only** through the ERP. We must never modify live legacy database or edit the replicated records. Only newly designed operational verification/queue/log tables may receive writes.
3. Propose **phased implementation pull requests** for: zone/RBAC mappings; read-only zone/type/year record views; invalid-record flags; exact snapshot batch submission; central API Operator queue; secure durable CRS UAT worker; daily & zone-wise reporting. Mark any decisions requiring Health/DBA/CRS approval.
4. Explicitly enforce three zones (Sangli, Miraj, Kupwad), user's allowed zone(s), and default *not flagged invalid* status. The Zone User submits to **internal operator queue**, **not directly to CRS**. Only the API Operator dispatches. System API-eligibility validation is separate from user flag status.
5. Handle Birth nested `data` and Death top-level `DEA_LE_*` payloads. Use sanctioned CRS codes (English=1, Marathi=10; gender 1/2/3; place provisional 1=House,2=Hospital,3=Other). Do not invent missing registrar-unit IDs, form/reporting dates, credentials or unknown API field names. Add uncertain points to the open-decisions document.
6. Include tests for server-side zone isolation, audit, batch duplicates, job restart/ambiguous CRS responses, data immutability and redacted logs.

**First response expected from Copilot:** repository architecture findings; any schema mismatches; proposed minimal new operational tables and permissions; UI component reuse plan; milestones; unresolved questions. Do not write production code until approved.
