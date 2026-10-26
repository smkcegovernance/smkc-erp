# Gunthewari Standalone Extraction

This folder is an extraction snapshot of the Gunthewari implementation moved out from the ERP shell.

## Included

- `src/town-planning/gunthewari` : primary module routes, pages, services, styles, components
- `src/general-administration/gunthewari` : legacy redirect-compatible module copy/routes
- `src/town-planning-root` : parent route wrappers used by the module
- `integration-snapshots` : shared ERP files captured for migration reference

## Notes

- This extraction preserves source as-is from ERP at extraction time.
- ERP-side revert is handled separately after extraction.
- Integration snapshots are references and not yet adapted for a standalone app runtime.
