# SMKC Health Department → CRS Integration — Copilot Handover

**Use with the existing Next.js ERP repository.** This package is documentation and sanitized reference metadata, **not** a ready-to-deploy implementation.

## Contents

- `.github/copilot-instructions.md` — **place in existing ERP repo** at this exact path (merge carefully with any existing instructions; do not overwrite other project policies).
- `docs/CRS_INTEGRATION_SPECIFICATION.md` — consolidated requirements, architecture, schema reference, roles, UI workflow, API rules, security and acceptance criteria.
- `docs/OPEN_DECISIONS_AND_TESTS.md` — questions to resolve, owners, security/UAT test matrix, rollout gates.
- `reference/BD_CRS_SCHEMA_INVENTORY.csv` — extracted columns and Oracle types from `BD All Tables CRS(1).xlsx` (18 tables / 387 fields).
- `reference/POSTMAN_ENDPOINTS_NO_SECRETS.json` — endpoint names/methods/URLs only. Raw original collection intentionally not included due to credential exposure.

## To give GitHub Copilot the task

1. Add package contents into your **existing ERP repository**, preserving the `.github` and `docs` paths, and keep them under code review.
2. In Copilot Chat/Agent mode, paste the task from `COPILOT_START_PROMPT.md` below or reference the two docs directly.
3. Require **repo and DB reconnaissance first**, then a phase-based implementation plan and small pull requests. Never allow the agent to apply changes to original live SMKC tables.
4. Have the Health Department approve the open workflow decisions and CRS team clarify API discrepancies before UAT data dispatch.

**Data-handling note:** Do not commit raw CRS API PDF annex secrets, Postman collection, exported personal registration data, or real tokens. Rotate exposed credentials and store active material securely outside Git.
