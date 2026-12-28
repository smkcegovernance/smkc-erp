# Outstanding decisions, dependencies and test plan

## A. Authority and data questions — resolve before UAT transfer

| ID | Question / dependency | Owner | Blocker for |
|---|---|---|---|
| D01 | Confirm actual ERP Git repository, router, existing Health Department menu, component library, auth/RBAC and CI/job infrastructure | ERP team | UI architecture and implementation |
| D02 | Confirm source/live and new Oracle `BD` connection separation, read-only grants and migration-count reconciliation | DBA | All data access |
| D03 | Approve `(ULB_CODE, DIV_CODE)` to Sangli/Miraj/Kupwad zone map; confirm division effective dates | Health + DBA | Zone permission and counts |
| D04 | Confirm Birth and Death natural keys, legacy cancellations, corrections, duplicate flags and eligible population | Health + DBA | Queue uniqueness |
| D05 | Obtain actual CRS registration-unit master and registrar-user IDs for SMKC, ensure user active and assigned to unit | CRS + SMKC | API payloads |
| D06 | Identify original reporting date and Form No sources; verify format of CRS registration number | Health + DBA + CRS | Mandatory API validation |
| D07 | Approve name splitting and local-language text display; perform sample-based Unicode accuracy QA | Health + migration team | Data quality |
| D08 | Confirm secondary language Marathi code=10 and Death place master 1/2/3 versus old API PDF conflicting examples | CRS | Final payload code map |
| D09 | Verify API field names, optional/required rules, date and address constraints using controlled UAT; Postman sample contains `//` comments and suspicious flags | CRS + developer | Client implementation |
| D10 | Confirm whitelisted *outbound* IP `61.0.40.206` from actual job host and test UAT token + both endpoints | Network + CRS | Connectivity |
| D11 | Obtain currently valid credentials by secure channel and rotate exposed material in Postman/PDF | Security + CRS | Auth/token tests |
| D12 | Confirm how CRS-side manual verification can be evidenced: portal export, API, authorized manual reconciliation | CRS + Health | Final-verification reports |
| D13 | Confirm allowed production transfer time (PDF suggests 00:00–07:00 IST), batch size, rate limits, retry/idempotency rules and production approval | CRS + Ops | Production sending |
| D14 | Approve invalid-flag reversal permissions, frozen-batch holding/cancellation, role assignments, export policy and retention | Health + ERP admin | Workflow/RBAC |
| D15 | Confirm new DB Unicode type/length constraints, especially large local-language text and 18-table record counts | DBA + migration team | Migration sign-off |

## B. Security design/test scenarios

| Test | Expected result |
|---|---|
| Zone user requests another zone by changing route/search/POST body | Server rejects or excludes out-of-scope records, including counts and exports |
| Zone user attempts direct API dispatch | Forbidden by authorization layer |
| ERP admin without CRS operator role attempts dispatch | Forbidden (no implicit admin bypass) |
| Zone user tries to change name/address via HTTP | Read-only source; forbidden; operational flag update only |
| Mark invalid on submitted-but-not-sent record | Hold item according to approved policy; no race dispatch |
| Two users queue same record simultaneously | Only one active initial assignment via DB constraint/transaction |
| Worker crashes after CRS may have received request | `OUTCOME_UNKNOWN`; no blind duplicate retry |
| Worker gets 400 validation error | Mark rejected with redacted error, do not retry automatically |
| Worker gets 429/503 with confirmed no acceptance | Delayed retry per approved bounded policy |
| Missing form/reporting/date/master mapping | System-blocked and cannot dispatch despite default operator Valid |
| UTF-8/Unicode Marathi name and address | Accurate output (sample verified against authoritative original) |
| Birth payload vs Death payload | Birth nested `data`, Death top-level fields; correct exact field spellings |
| Credentials in frontend bundles/logs | No secret/token/UID leak; secrets only server-side |
| Day boundary at 00:00 IST | Counts report correct `Asia/Kolkata` operational day |
| CRS API says accepted | `API_ACCEPTED` only, not auto `CRS_VERIFIED` |

## C. Developer test fixture policy

- Use **invented** names, identifiers, fake registration IDs and dates for automated tests. Never copy real people from sample DB exports or unredacted CRS payloads into the repository.
- API mocks must simulate token 200/401, API 200/400/429/500, timeouts and ambiguous send results.
- Write fixtures with Marathi Unicode and English, empty optional UID, missing mandatory mapping, hospital vs house, mixed zones, duplicate registration and year rollover.
- Generate reports from known fixture counts; verify every dashboard KPI definition against row-level data.
- UAT testing requires written approval of test record(s), actual whitelisted outbound IP, and rotated valid credentials.

## D. Evidence for signoff

1. Source-to-Unicode-table reconciliation summary by zone/type/year with record counts, spot-check signoff and missing columns.
2. Code/unit/user/field mapping register with owners and approved CRS definitions.
3. ERP UI screenshots proving reuse of Health Department shell and restricted zone access.
4. Flag/restore audit, batch header/detail immutable record IDs, dispatch authorization and retry tests.
5. Sanitized UAT connectivity evidence and CRS API responses for Birth and Death.
6. Dashboard reconciliation report, security test results, final approval record, production release/rollback plan.
