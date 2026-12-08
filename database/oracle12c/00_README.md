# SMKC e-Participation — Oracle 12c Database Package

**Target RDBMS:** Oracle Database 12c (12.1 / 12.2 compatible conservative SQL)  
**Architectural Owner:** Separate SMKC e-Participation External API Server (Phase 4B)  
**Portal Boundary:** The Next.js portal **never** connects directly to Oracle or runs these scripts.

---

## 1. Mandatory Pre-Execution Character-Set Check

Before executing any script on a SMKC Dev/Test Oracle 12c instance in Phase 4B, verify Unicode support for Marathi/Devanagari (`NVARCHAR2` / `AL32UTF8`):

```sql
SELECT PARAMETER, VALUE
FROM NLS_DATABASE_PARAMETERS
WHERE PARAMETER IN ('NLS_CHARACTERSET', 'NLS_NCHAR_CHARACTERSET');
```

All Marathi/bilingual text columns use `NVARCHAR2` / `NCLOB` so Devanagari data is preserved safely under `AL16UTF16` / `UTF8` national character sets.

## 2. Execution Order (Non-Destructive)

Run `install_all.sql` via SQL*Plus or SQLcl in a dedicated schema (never against existing SMKC ERP schemas, and never containing `DROP` or `TRUNCATE`):

1. `01_schema_version.sql`
2. `02_master_tables.sql`
3. `03_application_tables.sql`
4. `04_scrutiny_tables.sql`
5. `05_security_tables.sql`
6. `06_audit_tables.sql`
7. `07_sequences.sql`
8. `08_constraints_indexes.sql`
9. `09_views.sql`
10. `10_master_seed.sql`
11. `11_course_seed.sql`
12. `12_eligibility_seed.sql`
13. `13_document_requirement_seed.sql`
14. `14_rbac_seed.sql`
15. `15_verification.sql`
