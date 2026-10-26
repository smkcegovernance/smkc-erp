# SMKC EMS – Legacy PMS Database Reuse & Integration Instructions
## For GitHub Copilot / Development Team

### 1. Objective

The proposed **SMKC Employee Management System (EMS)** will be developed inside the existing SMKC ERP under:

**Municipal Central Establishment Section / मध्यवर्ती आस्थापना कक्ष**

The EMS is primarily an **employee establishment, workforce, posting, transfer, charge and organizational tracking system**.

The existing legacy Payroll Management System (PMS) database/schema:

**`EMPPMS2160926`**

already contains important and valid employee, department, designation, service and payroll data for permanent employees.

The EMS must **reuse verified existing PMS master data** instead of creating a second duplicate permanent-employee database.

At the same time, EMS must add new tables only for functionality that is missing or cannot safely be represented by the legacy PMS structure.

---

# 2. Core Design Principle

Do not replace the legacy PMS.

Do not redesign salary/payroll processing.

Do not duplicate permanent employee master data unnecessarily.

Use:

**Legacy PMS = core/reference source**

and

**EMS = extension + tracking + unified workforce layer**

## Fixed Legacy Source Decisions

The following source-table decisions are **final for the current EMS design** and must be followed by GitHub Copilot and the development team:

- **Employee Job / Service Information:** use **`PMSCEMPJOBDET` only**.
- **Designation Master:** use **`PMSDESIGNATIONDET_NEW` only**.

Do not implement fallback, UNION/UNION ALL, or automatic source switching to similarly named legacy tables for these two domains. Other similar tables may be retained and inspected for historical/reference purposes only.

---

The EMS should provide one unified workforce view containing:

- Permanent employees from PMS
- Contractual / Honorarium employees
- Substitute employees
- Daily wage employees
- Apprentices
- ITI employees
- Chief Minister Youth Scheme employees
- Any future employment categories

Permanent payroll processing will continue in PMS unless separately decided later.

---

# 3. Important EMS Employee Model

The EMS must never reduce an employee to only:

- Current Department
- Current Designation

The following concepts must remain separate:

### A. Employee Identity / Basic Details
Who the employee is.

### B. Main / Substantive Appointment
The employee's original/formal appointed department and designation.

### C. Current Working Posting
Where the employee is currently working and what role is currently performed.

### D. Additional / Temporary / In-Charge Charge
Any additional responsibilities held simultaneously.

### E. Historical Movements
Transfers, postings, promotions, deputations, relieving and other changes.

These records must be preserved independently.

---

# 4. Current Database Analysis – Important Findings

The schema analysis identified approximately:

- **273 tables**
- **5,687 exported column entries**
- **8 views**
- Multiple historical, duplicate-looking, staging and payroll-only structures

No legacy table should be deleted merely because another similar table exists.

The existing payroll application may still depend on older tables, views, stored procedures or packages.

Until full dependency validation is complete, legacy PMS tables must be treated as **read-only sources** for EMS.

---

# 5. Primary Existing Tables to Investigate / Reuse

## 5.1 Employee Identity / Biodata

### `PMSEMPLOYEEBIODATADET`

Likely purpose:
- permanent employee identity / biodata master

Recorded primary key:
- `ULB_CODE`
- `EMP_CODE`

Important available concepts include:
- employee code
- employee name
- birth date
- gender
- contact/basic identity fields
- `EMP_CODE_NEW`
- `VACANT_FLAG`

### EMS Use

Use selected verified basic fields only.

Do not expose unnecessary sensitive payroll/personal data.

Do not assume `EMP_CODE` alone is globally unique.

The EMS identity mapping must preserve:

`SourceSystem + ULB_CODE + LegacyEmployeeCode`

---

# 6. Existing Job / Service Data

Two important alternative tables exist:

### `PMSCEMPJOBDET`
### `PMSEMPJOBDET`

Both appear to contain employee job/service/payroll configuration.

`PMSCEMPJOBDET` contains concepts such as:

- `INIDESIG_CODE`
- `INIJON_DATE`
- `APPTYPE_CODE`
- `SERVICETYPE_CODE`
- `PRDESIG_CODE`
- `PRJOIN_DATE`
- `DEPT_CODE`
- `SECTION_CODE`
- `BILL_CODE`
- `POST_NO`
- `CADRE_CODE`
- `RETIRED`
- `R_DATE`

### Critical Rule

Do not use both as separate employee sources.

Do not `UNION ALL` them as if they represent different employees.

Before choosing the authoritative current job source:

1. inspect existing PMS views;
2. inspect application queries;
3. inspect object dependencies;
4. compare employee-key coverage;
5. compare status/retirement handling;
6. confirm with payroll vendor/DBA if required.

`PMSCEMPJOBDET` is the **final selected and authoritative employee job/service source for EMS**. Do not use `PMSEMPJOBDET` or any other alternative job/service table for normal EMS operations unless SMKC explicitly revises this decision.

---

# 7. Department Master

### Primary candidate: `PMSDEPARTMENTDET`

Likely purpose:
- department code/name master
- local-language label
- status/validity

### Other department-related structures

- `DEPARTMENTNAME`
- `VALID_DEPTS`
- `PMSBILLDET`

These must not automatically become EMS Department Master.

### Important

`PMSBILLDET` represents a payroll bill group / salary-controlling unit.

**Bill Group is not necessarily the employee's current working department.**

EMS must keep separately:

- Parent/Substantive Department
- Current Working Department
- Salary/Bill Controlling Unit

---

# 8. Section / Branch Structure

### `PMSSECTIONDET`

Likely purpose:
- department-section reference

Potential mapping:

`PMSCEMPJOBDET.SECTION_CODE`
to
`PMSSECTIONDET.SEC_CODE`

Validate department + section uniqueness before relying on this relationship.

---

# 9. Designation Master

The **final selected and authoritative designation source for EMS is `PMSDESIGNATIONDET_NEW` only**.

Do not use `PMSDESIGNATIONDET`, `EMPDESIG`, `DESIGNATIONDET`, or `DESIGNATIONFINALLAUG` as EMS designation masters. They may be retained only for legacy/reference purposes.

### `PMSDESIGNATIONDET_NEW`

Recorded key appears to be:

- `ULB_CODE`
- `DESIG_CODE`
- `DEPT_CODE`

Therefore:

**Never assume `DESIG_CODE` alone is globally unique.**

The EMS must retain the full legacy identity and later map it to the official SMKC Service Rules designation inventory.

The proposed EMS has **148 official designation/cadre entries**.

The correct approach is:

Legacy PMS Designation
→ EMS Designation Mapping
→ Official Service Rule Designation

Do not renumber or overwrite legacy designation codes.

---

# 10. Cadre and Post Tables

Potential reusable tables:

### `PMSCADREDET`
Cadre reference.

### `PMSPOSTDET`
Post/cadre/order reference.

### `PMSCADREDESIGDET`
Existing cadre-designation mapping structure; check actual live population before creating another mapping table.

### `PMSVACANTPOSTDET`
Possible vacancy/post mapping structure; verify current use.

Do not create duplicate cadre/post masters until these existing structures are fully assessed.

---

# 11. Akrutiband / Sanctioned Strength

### `PMSAKRUTIBANDHDET`

This is a high-priority reuse candidate.

It contains fields such as:

- `AKRUTI_NO`
- `DEPARTMENT_CODE`
- `DEPARTMENT_NAME`
- `DESIGNATION_CODE`
- `DESIGNATION_NAME`
- `GOVT_APPROVED_SEATS`
- `NEW_APPROVED_SEATS`
- `TOTAL_SEATS`

### Important

A table row is not necessarily one sanctioned post.

Do not interpret the approximate row count as sanctioned strength.

Before reuse:

- confirm approval/order/version;
- understand seat measures;
- map department/designation codes;
- check whether different Akrutiband versions overlap.

---

# 12. Existing Original vs Working Department Data

Two important reconciliation structures already exist:

### `EMPLOYEEDETAILS`

Contains fields such as:

- `EMPLOYEENUMBER`
- `NEWEMPLOYENUMBER`
- `ORIGINALLYPOSTEDDEPARTMENT`
- `WORKINGDEPARTMENT`
- `OLDDESIGNATION`
- `NEWDESIGNATION`

### `PMSCEMPJOBDET_NEW`

Contains similar old/new employee and original/working-department concepts.

### EMS Rule

Do not automatically make either table the authoritative Employee Master.

Treat them as possible:

- migration crosswalks;
- reconciliation datasets;
- old-to-new employee code mappings;
- historical department mapping sources.

Validate them against official orders/current data before seeding EMS history.

---

# 13. Existing Movement / Transfer / Promotion Data

The database already contains important movement structures.

### `PMSEMPPROTRANSDERDET_NEW`

Important fields include:

- `EMP_CODE`
- `EMP_CHANGESNO`
- `PT_FLAG`
- `PT_DATE`
- `PT_REFNO`
- `PT_REFDATE`
- `OLDDEPTCODE`
- `NEWDEPTCODE`
- `OLDDESIGCODE`
- `NEWDESIGCODE`
- `OLDBILLCODE`
- `NEWBILLCODE`
- `STATUS`
- `AUTHBY`
- `AUTHDT`

This is potentially very valuable for EMS historical migration.

### Related tables

- `PMSEMPPROTRANSDERDET`
- `PMSEMPPROTRANSDERARCHIVEDET`
- `PMSCEMPJOBARCHIVEDET`

### EMS Rule

Do not immediately build a completely new transfer-history system without checking whether valid legacy movement history can be imported/reused.

However, do not write new EMS transactions directly into these tables until:

- `PT_FLAG` meanings are known;
- status/workflow values are decoded;
- effective-date behavior is understood;
- application dependencies are confirmed.

For new EMS transactions, a new normalized EMS posting/movement model may still be preferable.

Legacy history can then be imported/mapped into it.

---

# 14. Appointment and Service Types

Candidate masters:

### `PMSAPPTYPEDET`

### `PMSSERVICETYPEDET`

Important:

Appointment Type is **not automatically the same as Employment Type**.

The EMS employment categories currently include:

- Permanent
- Contractual / Honorarium
- Substitute
- Stipendiary
- Daily Wage
- Apprentice
- ITI
- Chief Minister Youth Scheme

Do not force these eight EMS categories to equal values in `PMSAPPTYPEDET` or `PMSSERVICETYPEDET` without label verification.

Create an explicit mapping where necessary.

---

# 15. Retirement / Exit Information

Important existing candidates:

### `PMSRETIREDET`
Likely retirement/exit order register.

### `PMSRETIRETYPEDET`
Retirement/exit-type reference.

### `PMSRAGEDET`
Retirement-age/class reference.

### `EMP_RETIREMENTS`
Alternative retirement dataset.

Use retirement as a historical service event.

Never delete an employee because the employee has retired.

EMS should change service status while preserving complete history.

---

# 16. Existing Views

Important existing PMS views include:

### `EMP_INFO`

Likely combines:
- employee
- job
- department
- bill/payroll information

It also exposes sensitive payroll and personal fields.

Do not directly expose the complete view to EMS users.

If useful, create a restricted EMS projection.

### `VALID_EMP`

Likely combines employee/job/designation information and may contain important existing validity filters.

### `VALID_DEPTS`

Despite its name, it contains bill-related columns.

Do not assume it is the canonical Department Master.

### Other views

- `ATTENDANCE_ENTERED`
- `AUTHORISED_ATTENDANCE`
- `NETPAY_DETAILS`
- `PTDETAILS`
- `DED_TRIAL`

These are primarily payroll/attendance/reporting candidates and should remain outside the core EMS employee master.

---

# 17. Proposed Database Architecture

Use this model:

```text
LEGACY PMS DATABASE / EMPPMS2160926
        |
        |-- Employee Biodata
        |-- Job / Service
        |-- Department
        |-- Section
        |-- Designation
        |-- Cadre / Post
        |-- Akrutiband
        |-- Existing Movement History
        |-- Payroll / Salary
        |
        v
EMS SOURCE / MAPPING LAYER
        |
        |-- Employee Identity Mapping
        |-- Department Mapping
        |-- Designation Mapping
        |-- Employment Type Mapping
        |-- Legacy Movement Import Mapping
        |
        v
EMS EXTENSION TABLES
        |
        |-- Non-Permanent Employee Details
        |-- Substantive Appointment (if legacy data cannot reliably provide it)
        |-- Posting / Transfer History
        |-- Additional Charge
        |-- Order Register
        |-- Reporting Hierarchy
        |-- Organizational Structure Extensions
        |-- Audit Log
        |
        v
UNIFIED EMS SERVICES / VIEWS / APIs
        |
        v
SMKC ERP – EMS UI
```

---

# 18. Permanent Employee Strategy

For permanent employees:

Do not create and manually maintain a completely separate copy of PMS biodata.

Use PMS as the source for verified core fields such as:

- Legacy Employee Code
- Employee Name
- Date of Birth
- Service Joining Date
- verified main designation/post where available
- verified department reference where available

Then enrich through EMS.

---

# 19. Non-Permanent Employee Strategy

PMS may not fully contain all current non-permanent categories.

The EMS must support them independently.

Create EMS-controlled employee records for categories not reliably available in PMS.

Every employee must still receive a common EMS identity.

Conceptually:

```text
EMS_EMPLOYEE_ID
SOURCE_SYSTEM
SOURCE_EMPLOYEE_KEY
EMPLOYMENT_TYPE
```

For permanent employees:

```text
SOURCE_SYSTEM = PMS
SOURCE_EMPLOYEE_KEY = ULB_CODE + EMP_CODE
```

For EMS-native employees:

```text
SOURCE_SYSTEM = EMS
SOURCE_EMPLOYEE_KEY = EMS generated key
```

Do not merge people by employee name.

---

# 20. Unified Employee View

After source identity is verified, create a unified service/view.

Conceptually:

```text
Permanent PMS Employees
+
EMS-managed Non-Permanent Employees
=
Unified EMS Employee Directory
```

Use `UNION ALL` only after both datasets have a compatible and controlled projection.

Do not directly `UNION ALL` multiple competing legacy employee/job tables.

---

# 21. New EMS Tables – Create Only Where Needed

Do not create new tables merely because the EMS specification originally suggested them.

First determine whether a reliable equivalent already exists in PMS.

New EMS tables are appropriate for capabilities not sufficiently supported by the legacy schema, especially:

### A. EMS Employee Identity Registry / Mapping
Required to unify PMS and EMS-native employees.

### B. Non-Permanent Employee Extension
For employees not maintained in PMS.

### C. Current Posting / Effective-Dated Posting History
Create if the existing PMS movement structure cannot safely support the new EMS business model.

Must support:
- one active primary posting;
- effective from/to;
- department;
- working designation;
- reporting role;
- order reference.

### D. Additional Charge Assignment
Likely new capability.

The schema review did not confirm a structure supporting multiple simultaneous additional/in-charge assignments.

Must allow:
- multiple active additional charges;
- separate charge department/designation;
- effective dates;
- order reference;
- relieving/end action.

### E. EMS Order Master
Create if existing PMS order references are insufficient for a central establishment order register.

### F. Reporting Relation / Organizational Hierarchy
Needed for current operational organization chart where existing structures are incomplete.

### G. Mapping Tables
May be needed for:
- legacy department → EMS department;
- legacy designation → official 148 designation;
- operational unit → planning department;
- service-rule group mappings.

### H. EMS Audit Log
All official EMS changes must be traceable.

---

# 22. Do Not Create These Duplicate Concepts Prematurely

Do not automatically create replacement tables for:

- Permanent Employee Biodata
- Department Master
- Designation Master
- Cadre Master
- Post Master
- Akrutiband
- Appointment Type
- Retirement Type
- Existing movement history

until the respective legacy table has been validated.

---

# 23. Do Not Use Payroll Transaction Tables as EMS Masters

Salary/payroll structures must remain owned by PMS.

Do not use payroll tables to derive establishment truth unless specifically verified.

Examples include:

- salary calculation tables;
- deduction tables;
- allowance tables;
- bank/account tables;
- attendance transaction tables;
- monthly payroll result tables;
- bill-processing tables.

EMS may read selected information later through controlled integrations.

---

# 24. Data-Security Rule

EMS does not need all fields available in PMS.

Do not expose or duplicate:

- bank account number;
- PAN;
- Aadhaar;
- salary amounts;
- deductions;
- other unnecessary personal/payroll details

merely because they exist in PMS.

Use minimum required fields for Employee Management.

---

# 25. Legacy Table Safety

The following operations are prohibited during discovery and Phase 1 unless explicitly approved:

- `DROP TABLE`
- `TRUNCATE TABLE`
- structural `ALTER TABLE`
- mass `UPDATE`
- mass `DELETE`
- changing existing keys/constraints
- modifying payroll packages/procedures
- modifying PMS triggers
- changing PMS views used by the payroll application

All legacy integration work should initially be read-only.

---

# 26. Duplicate / Alternative Tables

Several table families appear to have duplicate or alternative versions.

Do not delete them.

Examples:

```text
PMSCEMPJOBDET
PMSEMPJOBDET

PMSDESIGNATIONDET
PMSDESIGNATIONDET_NEW
EMPDESIG
DESIGNATIONDET

PMSEMPPROTRANSDERDET
PMSEMPPROTRANSDERDET_NEW
PMSEMPPROTRANSDERARCHIVEDET

PMSCEMPJOBDET
PMSCEMPJOBARCHIVEDET

PMSRETIREDET
EMP_RETIREMENTS
```

Classify them as:

- authoritative core;
- current operational;
- reconciliation;
- historical/archive;
- staging/snapshot;
- payroll-only;
- unverified.

Never classify them as safe-to-delete solely from names or row counts.

---

# 27. Staging / Snapshot Tables

Tables with date-like or vendor/export-style names, including many `ASCENTECH...` objects, appear likely to be snapshots/staging/backup extracts.

Do not use them as default EMS data sources.

Do not delete them without dependency and DBA review.

---

# 28. Required Validation Before Production Integration

Before connecting the real EMS backend, resolve these items:

1. Confirm `EMPPMS2160926` is the actual production/current PMS schema and not a restored copy.
2. Confirm authoritative permanent employee identity key.
3. Determine meaning of `EMP_CODE_NEW`.
4. Determine meaning of `VACANT_FLAG`.
5. Determine meaning of `STATUS` / `VALIDFLAG`.
6. Determine meaning of `RETIRED`.
7. Use `PMSCEMPJOBDET` only as the authoritative employee job/service table and validate the EMS-required field meanings.
8. Use `PMSDESIGNATIONDET_NEW` only as the authoritative designation source and validate its join/code mapping.
9. Confirm department/master relationships.
10. Retrieve SQL definitions of `EMP_INFO`, `VALID_EMP`, `VALID_DEPTS`.
11. Validate movement `PT_FLAG` values.
12. Validate status/authorization rules for movement history.
13. Validate Akrutiband order/version.
14. Confirm whether `PMSPOSTDET` represents a post category or individual position.
15. Verify how non-permanent employees are currently represented, if at all.

Do not make final architectural decisions based only on table names.

---

# 29. Development Sequence for GitHub Copilot

## Phase A – UI/UX
Continue with the existing EMS UI/UX Phase 1 using mock/service abstractions.

Do not bind UI directly to legacy tables.

## Phase B – Read-Only PMS Adapter

After validation, implement a dedicated PMS data-access layer.

Suggested conceptual services:

```text
IPmsEmployeeRepository
IPmsJobRepository
IPmsDepartmentRepository
IPmsDesignationRepository
IPmsAkrutibandRepository
IPmsMovementRepository
```

Do not scatter direct SQL throughout controllers/views.

## Phase C – EMS Extension Database

Create EMS-owned tables only for validated missing functions.

## Phase D – Unified EMS Service

Combine:

- PMS permanent employee projection;
- EMS employee extension;
- current posting;
- active charge;
- hierarchy;
- orders.

## Phase E – Controlled Write Integration

Only after the business rules are finalized should any PMS write-back be considered.

Default design should minimize PMS writes.

---

# 30. Suggested Employee Master Projection for EMS

The initial EMS employee master does not need to be lengthy.

Required practical fields:

- EMS Employee ID
- Legacy PMS Employee Code, where applicable
- Employee Full Name
- Employment Type
- Date of Birth
- Service Joining Date
- Main / Substantive Department
- Main / Substantive Designation
- Current Working Department
- Current Working Designation
- Current Posting From
- Service Status
- Optional Mobile Number
- Remarks

Current posting and additional-charge changes must not overwrite original/substantive appointment history.

---

# 31. GitHub Copilot Mandatory Rules

When implementing EMS:

1. Read `.github/copilot-instructions.md`.
2. Read all EMS documents under `/docs`.
3. Treat this file as the **database reuse and integration policy**.
4. Do not create a second permanent-employee master unless specifically approved.
5. Do not treat payroll bill group as current department.
6. Use `PMSDESIGNATIONDET_NEW` only for designation master data; do not substitute another designation table.
7. Use `PMSCEMPJOBDET` only for employee job/service data; do not combine it with alternative job tables.
8. Do not expose sensitive payroll fields through EMS.
9. Do not modify legacy PMS structures in Phase 1.
10. Use a repository/service adapter between EMS and PMS.
11. Preserve all source IDs.
12. Preserve legacy history.
13. Use mapping tables rather than overwriting official legacy codes.
14. Add new normalized EMS tables only for missing functionality.
15. Keep payroll and establishment responsibilities logically separate.
16. Any database change must be reviewed before execution.

---

# 32. Final Target

The final system should work conceptually as follows:

```text
Employee opens in EMS
        |
        +-- Identity/basic data
        |       -> PMS if permanent
        |       -> EMS if non-permanent
        |
        +-- Main/Substantive Position
        |       -> verified PMS/source appointment data
        |
        +-- Current Posting
        |       -> EMS effective-dated posting layer
        |
        +-- Additional Charges
        |       -> EMS charge layer
        |
        +-- Historical Movements
        |       -> validated PMS history + new EMS history
        |
        +-- Department / Designation
        |       -> verified legacy masters + EMS mapping
        |
        +-- Payroll
                -> existing PMS remains responsible
```

The objective is **not to replace PMS**.

The objective is to convert the existing correct PMS employee data into a dependable foundation for a modern SMKC Employee Management System while adding only the missing establishment-management functionality.

