-- install_all.sql
-- Non-destructive master installer for Oracle 12c (SQL*Plus / SQLcl)
SET DEFINE OFF
WHENEVER SQLERROR EXIT SQL.SQLCODE

@@01_schema_version.sql
@@02_master_tables.sql
@@03_application_tables.sql
@@04_scrutiny_tables.sql
@@05_security_tables.sql
@@06_audit_tables.sql
@@07_sequences.sql
@@08_constraints_indexes.sql
@@09_views.sql
@@10_master_seed.sql
@@11_course_seed.sql
@@12_eligibility_seed.sql
@@13_document_requirement_seed.sql
@@14_rbac_seed.sql
@@15_verification.sql
