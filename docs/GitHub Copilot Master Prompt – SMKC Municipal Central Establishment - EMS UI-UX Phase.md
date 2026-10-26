# SMKC MUNICIPAL CENTRAL ESTABLISHMENT SECTION – EMPLOYEE MANAGEMENT SYSTEM (EMS)
## UI/UX FIRST DEVELOPMENT – SAFE UPDATE MODE

You are working inside the **existing Sangli Miraj & Kupwad City Municipal Corporation (SMKC) ERP application**.

This is NOT a greenfield application and you must NOT create a separate standalone ERP or unrelated HRMS application.

The objective is to add a new section in the existing SMKC ERP called:

**Municipal Central Establishment Section**  
**मध्यवर्ती आस्थापना कक्ष**

Inside this section, develop the proposed:

**Employee Management System (EMS)**

The current phase is primarily for **UI/UX, screen flow, navigation, employee/officer viewing, employee/officer management, organization structure and requirement finalization**.

Database architecture, final APIs, payroll integration and biometric integration will be decided later.

Therefore, this phase must be built in a way that allows us to finalize the entire module visually and functionally without locking the application to a specific database or external system.

---

# 1. IMPORTANT REFERENCE DOCUMENTS

Before development, read and understand these project documents completely:

1. `SMKC_EMS_Copilot_Implementation_Specification.md`
2. `SMKC_EMS_Web_Module_Functional_Technical_Report.docx`

Treat these documents as the **authoritative EMS domain and business-rule specifications**.

Do not simplify the project into a generic Employee Master or HRMS.

The EMS represents SMKC establishment, workforce, sanctioned post, original appointment, current posting, officer hierarchy, additional charge and organizational structure.

Where this implementation prompt limits the scope to UI/UX Phase 1, follow this prompt for implementation scope while continuing to respect the domain model contained in the above documents.

---

# 2. SAFE UPDATE MODE – NON-NEGOTIABLE

This development must be performed in **SAFE UPDATE MODE**.

Before changing any code:

- Inspect the existing repository structure.
- Identify the existing SMKC ERP master layout.
- Identify header, sidebar, footer and navigation implementation.
- Identify existing authentication and logged-in-user layout.
- Identify the existing CSS framework.
- Identify Bootstrap version if used.
- Identify existing JavaScript libraries.
- Identify existing table/grid components.
- Identify modal implementation.
- Identify form components.
- Identify dropdown/select components.
- Identify breadcrumb style.
- Identify cards/dashboard style.
- Identify notification/toast/alert style.
- Identify pagination.
- Identify loading indicators.
- Identify confirmation dialogs.
- Identify validation-message styles.
- Identify existing localization mechanism.
- Identify current page naming and routing conventions.
- Identify role/permission conventions.
- Identify reusable components already available in the project.

**Do not redesign the complete ERP.**

**Do not replace the current layout.**

**Do not introduce another UI framework merely for EMS.**

**Do not introduce React, Angular, Vue, Tailwind or another major framework unless the existing project already uses it.**

Use the existing project's architecture and design system.

The new Municipal Central Establishment/EMS section must feel like a **native part of the existing SMKC ERP**, not a separately purchased application embedded inside it.

Do not unnecessarily modify unrelated existing modules.

Do not remove existing functionality.

Do not rename existing common components unless absolutely necessary.

Reuse existing styles/components wherever possible.

---

# 3. FIRST TASK BEFORE CODING

Before implementing screens, inspect the current ERP and determine:

- where a new main section should be added;
- how modules currently appear after login;
- how sidebar/menu items are created;
- how routes/pages are organized;
- how page authorization currently works;
- how dashboards are styled;
- how lists and forms are styled;
- how responsive design is handled;
- how bilingual Marathi/English content can be supported.

Then implement EMS using the same patterns.

Do not create duplicate versions of components that already exist.

---

# 4. ENTRY POINT INTO EMS

After a user successfully logs into the existing SMKC ERP, the ERP should display its normal existing dashboard/navigation.

Add a new section/module entry named:

**Municipal Central Establishment Section**

Marathi:

**मध्यवर्ती आस्थापना कक्ष**

Use an appropriate employee/organization/establishment icon consistent with existing ERP icon libraries.

When the user clicks this section, open the:

**SMKC Employee Management System Dashboard**

The user must remain inside the normal SMKC ERP shell, including the existing:

- header;
- sidebar;
- logged-in user information;
- navigation;
- footer;
- session handling;
- theme;
- notifications;
- breadcrumbs.

Do not open EMS as a visually unrelated application.

---

# 5. CURRENT PHASE – PRIMARY OBJECTIVE

For the present development phase, EMS is primarily intended to:

- view all SMKC officers and employees;
- search employees;
- filter employees;
- view individual employee profiles;
- manage employee information;
- view employee employment type;
- view original/substantive position;
- view current working department;
- view current working designation/role;
- view additional/in-charge assignments;
- view municipal departments;
- view department-wise employees;
- view department heads;
- view office heads;
- view branch heads;
- view controlling officers;
- view the current organizational hierarchy;
- view designation/cadre information;
- view department manpower;
- visually manage posting and charge information;
- establish the UI structure required for later establishment workflows.

Payroll processing itself is **NOT part of the current implementation phase**.

Recruitment automation, promotion automation, salary calculation and full attendance processing are also NOT required at this stage.

However, design the UI so these functions can be added later without restructuring the entire module.

---

# 6. DO NOT DECIDE THE FINAL DATABASE NOW

The final database architecture has not yet been decided.

SMKC may:

- use the existing ERP database;
- continue using the existing Oracle environment;
- create a separate EMS database;
- use another approved database architecture;
- integrate data from existing systems;
- or use a combination of these.

Therefore:

**DO NOT create final database migrations.**

**DO NOT create or alter production database tables.**

**DO NOT create final Oracle stored procedures.**

**DO NOT create database triggers.**

**DO NOT modify connection strings.**

**DO NOT make irreversible database architecture decisions.**

**DO NOT directly connect EMS screens to the existing payroll database at this stage.**

Instead, separate the UI from data access.

Use appropriate interfaces/services/repository abstractions according to the existing project architecture.

For example, conceptually use:

- EmployeeService
- DepartmentService
- DesignationService
- OrganizationService
- PostingService
- ChargeService
- OrderService

Names may be adapted to current SMKC ERP conventions.

Use mock/demo/local development data behind these services for the UI phase.

The eventual real implementation should be able to replace the mock service with API/database-backed implementation without redesigning screens.

---

# 7. MOCK DATA RULE

The domain documents provide:

- known workforce totals;
- employment-type counts;
- head-level officer hierarchy;
- controlling officer information;
- current operational units;
- official designation/cadre information.

Use this real specification data where available.

However, the documents explicitly **do not contain the complete employee roster of all departments**.

Therefore:

**DO NOT invent 2,108 fake named municipal employees.**

Use real officer/head-level data that is explicitly available in the specification.

For ordinary employee UI demonstrations, create only a small clearly labelled set of sample/demo records.

Keep demo employee fixture data separate from real configuration/reference data.

For screens requiring statistics for which actual employee-wise data is unavailable, show appropriate labels such as:

- Awaiting Employee Master Import
- Data Pending Integration
- Not Yet Mapped
- Demo Data
- Integration Pending

Do not present invented values as official corporation data.

---

# 8. CURRENT SMKC WORKFORCE BASELINE

Use the following current planning baseline in the UI:

Total known employees: **2,108**

Employment categories:

- Permanent Employee / कायम कर्मचारी – 1,219
- Contractual / Honorarium Employee / मानधन कर्मचारी – 646
- Substitute Employee / बदली कर्मचारी – 162
- Stipendiary / विद्यावेतन – 4
- Daily Wage / रोजंदारी – 8
- Apprentice / शिकाऊ – 2
- ITI Employee / ITI – 10
- Chief Minister's Youth Scheme / मुख्यमंत्री युवा – 57

Employment types must be treated as configurable.

More employment types may be added later.

Do not hard-code application behavior on the assumption that only these eight types will ever exist.

---

# 9. CRITICAL ORGANIZATIONAL DISTINCTION

The project currently contains three different organizational counts:

**45 departments**  
Current EMS planning baseline.

**44 operational units**  
Current operational department/office/unit entries under Revised Workload Order No. 549/2026 dated 04-08-2026.

**23 Service Rule department/service groups**  
Used for designation/cadre classification under the SMKC Service Rules, 2023.

These are NOT the same thing.

Never force:

45 departments = 44 operational units = 23 service-rule groups.

The UI and future data model must support mappings between them.

---

# 10. DESIGNATION / CADRE BASELINE

The official Service Rules contain:

**148 designation/cadre entries**

under:

**23 Service Rule department groups.**

The UI should allow users to browse these designation records.

The designation screen should support filters for:

- Service Rule Department
- Designation
- Grade
- Service Class
- Group
- Appointment Method
- Active Status

Where available from the specification, display:

- Service Rule Serial Number
- Designation Marathi
- Designation English
- Grade
- Service
- Appointment Method
- Promotion Percentage
- Direct Recruitment Percentage
- Deputation applicability
- Rule reference

This screen may initially be primarily read-only/reference-oriented.

---

# 11. MOST IMPORTANT EMS DOMAIN RULE

Never represent an employee using only:

`CurrentDepartment`

and

`CurrentDesignation`.

The user interface must visibly preserve the distinction between:

### A. Original / Substantive Appointment

The employee's formally appointed post and parent department.

### B. Current Working Posting

Where the employee currently works and which role/designation is currently performed.

### C. Additional / Temporary / In-Charge Responsibility

Any additional responsibility held simultaneously.

An employee may therefore visually display:

**Original Department:** Department A  
**Original Designation:** Designation A

**Currently Working At:** Department B  
**Current Working Role:** Designation B

**Additional Charge:** Department C – Designation C

All three must be visible simultaneously where applicable.

Never overwrite the original appointment in the UI merely because a current posting or temporary charge changes.

---

# 12. PROPOSED EMS NAVIGATION

Within Municipal Central Establishment Section, create a clean EMS navigation structure.

Recommended primary menu:

### Dashboard
Overview of municipal workforce and establishment.

### Employees
Complete Employee Directory and Employee Profiles.

### Officers & Hierarchy
Controlling officers, department heads, office heads, branch heads and current officer hierarchy.

### Departments
Department and organizational-unit information.

### Department Manpower
Department-wise employee deployment and strength view.

### Organization Chart
Sanctioned/Akrutiband versus Current Operational hierarchy.

### Designations / Cadre
148 official Service Rule designation/cadre entries.

### Postings & Charges
Current posting, transfer/attachment information and additional/in-charge responsibilities.

### Orders
Establishment-related order register/reference interface.

### Reports
Employee and organizational reports.

### Administration
Configuration/reference screens required for EMS.

For Phase 1, prioritize Dashboard, Employees, Officers & Hierarchy, Departments, Department Manpower, Organization Chart and Designations.

Postings, Charges and Orders should have proper UI foundations even if their final backend workflow is added later.

Payroll must not be part of the main operational menu yet except as a future integration/reference status.

---

# 13. EMS DASHBOARD

Create a professional municipal establishment dashboard.

The dashboard should provide a high-level snapshot without becoming visually overcrowded.

Recommended top KPI cards:

- Total Known Employees – 2,108
- Permanent Employees – 1,219
- Contractual/Honorarium – 646
- Substitute Employees – 162
- Other Employment Types – calculated from the remaining types
- Planning Departments – 45
- Current Operational Units – 44
- Official Designations – 148

Provide appropriate secondary dashboard sections such as:

### Workforce by Employment Type

Use a chart consistent with existing ERP chart components.

### Department Workforce

Show department-level employee count once data becomes available.

During mock mode, clearly label unavailable totals.

### Current Officer Structure

Show current controlling officers and high-level administrative distribution.

### Additional / In-Charge Responsibilities

Show active in-charge/additional-charge arrangements where known.

### Employee Data Status

Cards/counts for:

- Employee Master Imported
- Posting Mapped
- Department Mapped
- Designation Mapped
- Payroll Mapping
- Biometric Mapping

Where integrations do not yet exist, display "Pending Integration" rather than fabricated values.

### Quick Actions

Depending on permission:

- Add Employee
- Search Employee
- View Departments
- View Officer Hierarchy
- Assign Posting
- Assign Additional Charge
- View Organization Chart
- View Designation Master

Quick actions must follow existing ERP button styling.

---

# 14. EMPLOYEE DIRECTORY

Create a comprehensive employee search/list page.

Page title:

**Employee Directory / कर्मचारी यादी**

Provide:

- page heading;
- breadcrumb;
- summary count;
- search box;
- advanced filters;
- reset filters;
- export placeholder;
- Add Employee button based on permission.

Filters should include:

- Employee ID
- Payroll Number
- Employee Name
- Employment Type
- Parent Department
- Original Designation
- Current Working Department
- Current Working Designation
- Officer/Employee Group
- Service Status
- Charge Status
- Active/Inactive
- Search

The employee table should support, consistent with existing ERP capabilities:

- sorting;
- pagination;
- column visibility if already available;
- responsive behavior;
- server-side-compatible filtering architecture;
- loading state;
- empty state;
- error state.

Recommended columns:

- Employee ID
- Employee Name
- Employment Type
- Original Department
- Original Designation
- Current Department
- Current Role
- Additional Charge
- Service Status
- Actions

Use visual badges for employment type/status only if badges are already consistent with the ERP UI.

Actions:

- View
- Edit
- View Timeline
- Posting
- Charge
- More

Do not overload every row with large buttons.

Use the existing ERP action-menu pattern where available.

---

# 15. ADD / EDIT EMPLOYEE SCREEN

Create an employee form suitable for the future authoritative corporation Employee Master.

Do NOT make this one extremely long single-page form.

Organize it into logical sections, tabs or steps depending on the current ERP pattern.

Recommended sections:

### Basic Information

- Employee ID
- Employee Number
- Payroll Number
- First Name
- Middle Name
- Last Name
- Full Name Marathi
- Full Name English
- Date of Birth
- Gender if required by current establishment data
- Mobile Number
- Email
- Joining Date
- Employee Status

### Employment Information

- Employment Type
- Service Rule Applicability
- Officer/Employee Group
- Service Class where applicable

### Original / Substantive Appointment

- Parent Department
- Original Designation
- Appointment Type
- Appointment Date
- Sanctioned Post reference if applicable
- Order Number
- Order Date

### Current Working Position

- Current Department
- Current Working Designation/Role
- Current Reporting Officer
- Posting Type
- Effective From
- Order Reference

### Additional Charges

Allow multiple rows/cards.

Each charge should contain:

- Charge Department
- Charge Designation/Role
- Charge Nature
- Additional / Primary
- Effective From
- Expected End Date
- Order Number
- Order Date
- Status

### Integration Reference

For now only create future-ready display fields such as:

- Legacy Payroll Employee ID
- Biometric ID
- Payroll Mapping Status
- Biometric Mapping Status

Clearly label these as integration/reference fields.

Do not implement payroll processing.

---

# 16. EMPLOYEE PROFILE PAGE

The Employee Profile is one of the most important screens in EMS.

It should clearly answer:

**Who is this employee?**

**How is the person employed?**

**What is the person's original post?**

**Where does the person work today?**

**What additional charge does the person hold?**

**Which department controls the person?**

**What orders created the current position?**

Create a profile header containing:

- Employee photo/avatar placeholder
- Employee Name
- Employee ID
- Payroll Number
- Employment Type
- Current Working Department
- Current Working Role
- Active Status

Recommended profile tabs:

### Overview

Basic employee information and key status cards.

### Service Position

Original/Substantive Appointment versus Current Working Position shown side-by-side.

This distinction must be highly visible.

### Posting History

Timeline/table of working postings.

### Additional Charges

Active and historical additional/in-charge assignments.

### Orders

Orders connected with the employee.

### Department History

Movement between departments.

### Documents

UI placeholder for future employee/service documents.

### Payroll Mapping

Display legacy payroll mapping status only.

No salary calculation in this phase.

### Attendance Mapping

Display biometric mapping status only.

No attendance processing in this phase.

### Timeline

Combined chronological employee establishment history.

---

# 17. OFFICERS & HIERARCHY SCREEN

Create a dedicated screen for the current administrative officer structure.

Use Revised Workload Order No. 549/2026 dated 04-08-2026 as the current source for head-level hierarchy.

The screen should support:

- Commissioner/Administrator level
- Additional Commissioner
- Deputy Commissioners
- Controlling Officers
- Department Heads
- Sub-Department Heads
- Office Heads
- Branch Heads

Display:

- officer name;
- official designation;
- department/unit;
- hierarchy role;
- charge status;
- controlling officer;
- contact where available;
- order reference;
- effective status.

Charge statuses may include:

- Regular / नियमित
- In-Charge / प्रभारी
- Deputation / प्रतिनियुक्ती
- In-Charge Honorarium / प्रभारी-मानधन
- other configured statuses.

Provide:

### Tree View

Visual hierarchy.

### List View

Filterable searchable administrative table.

### Controlling Officer View

Select a controlling officer and show departments/units under their control.

### Department Head View

Select department and show current head/office head/branch head.

The hierarchy must be generated from fixture/reference data rather than hard-coded into HTML markup.

---

# 18. ORGANIZATION CHART

Provide an Organization Chart page with two major modes:

### Sanctioned / Akrutiband

Future representation of sanctioned posts/cadre hierarchy.

### Current Operational

Current organizational hierarchy based on current posting, reporting and charge arrangements.

Use a toggle/tab:

**Sanctioned / Akrutiband**  
**Current Operational**

Provide filters:

- As of Date
- Department
- Employment Type
- Officer/Employee
- Designation
- Charge Status

For the current UI prototype, use available head-level hierarchy and demo employees.

Do not fabricate complete department employee trees.

The design must support adding subordinate employees later after Employee Master/current-posting import.

---

# 19. DEPARTMENTS SCREEN

Create:

**Department & Organizational Units**

Provide a card or table view according to existing ERP design standards.

Display:

- Department Code
- Department Name English
- Department Name Marathi
- Unit Type
- Parent Department/Unit
- Controlling Officer
- Department Head
- Office Head
- Branch Head
- Current Employees
- Active Status
- Actions

Support:

- departments;
- offices;
- branches;
- cells;
- sections;
- operational units;
- aliases/mappings.

Remember:

45 department planning master and 44 current operational units must not be forcibly merged.

Create the UI in a way that mappings can later be managed.

---

# 20. DEPARTMENT DETAIL PAGE

When a department is selected, open a Department Detail page.

Header:

- Department Name
- Marathi Name
- Department Code
- Controlling Officer
- Department Head
- Office Head
- Active Status

Tabs:

### Overview

### Employees Working Here

### Parent/Substantive Employees

### Employees Received From Other Departments

### Parent Employees Working Elsewhere

### Officers / Heads

### Designations

### Additional Charges

### Orders

### Manpower

This layout should make it possible to understand the actual workforce deployment of each municipal department.

---

# 21. DEPARTMENT MANPOWER VIEW

Create a manpower view designed for establishment officers and senior administration.

The screen should eventually display:

- Sanctioned Posts
- Filled Substantive Posts
- Vacant Posts
- Actual Employees Working
- Permanent Employees
- Contractual/Honorarium Employees
- Other Employment Types
- Employees Received From Other Departments
- Parent Department Employees Working Elsewhere
- Additional Charge Positions

During this UI phase:

Use available actual totals where supported.

Where detailed sanctioned or employee-wise data is not available, display pending/mapping status rather than invented values.

Allow department selection and drill-down.

---

# 22. DESIGNATION / CADRE SCREEN

Create a searchable master/reference screen containing the official 148 designation/cadre entries from the specification.

Display:

- Serial Number
- Service Rule Department
- Designation Marathi
- Designation English
- Grade
- Service
- Group
- Appointment Method
- Active Status
- View Details

Designation details should be able to display:

- direct recruitment method;
- promotion method;
- deputation method;
- appointment percentage;
- eligibility text;
- minimum service requirement;
- service class;
- rule/reference source.

Do not turn these into hard-coded dropdown options inside individual pages.

Represent the data through reusable master/reference objects.

---

# 23. POSTING MANAGEMENT UI

Create the UI foundation for employee posting management.

The final database transaction process will be implemented later, but the user should be able to visually finalize the workflow now.

Posting form should first show:

### Employee Current Position Summary

- Employee
- Employment Type
- Parent Department
- Original Designation
- Current Department
- Current Role
- Existing Active Charges

Then allow:

### Posting Action

- Transfer
- Temporary Attachment
- Posting Change
- Deputation
- Return From Deputation
- Relieving
- Other configured type

Fields:

- From Department
- To Department
- Current Working Designation
- Reporting Officer
- Effective Date
- Order Number
- Order Date
- Remarks

For mock mode, saving may update the temporary mock/local UI data model.

Do not alter the employee's original/substantive appointment when changing the working posting.

---

# 24. ADDITIONAL CHARGE MANAGEMENT UI

Create a separate workflow for:

**Additional / Temporary / In-Charge Charge**

Never combine this invisibly with the normal Posting form.

Before assignment, show:

- Employee Original Post
- Parent Department
- Current Working Department
- Current Working Role
- Existing Active Charges

Fields:

- Target Department
- Charge Designation/Role
- Charge Nature
- Additional or Primary
- Effective From
- Expected End Date
- Order Number
- Order Date
- Remarks

Allow multiple active additional charges in the UI.

Do not automatically change:

- substantive post;
- parent department;
- salary designation;
- payroll entitlement.

Provide separate:

**Relieve / End Charge**

action.

---

# 25. ORDER REGISTER UI

Prepare an establishment Order Register interface for future use.

Order types may include:

- Appointment
- Posting
- Transfer
- Promotion
- Additional Charge
- Temporary Charge
- Deputation
- Relieving
- Workload Order
- Administrative Order
- Other

Display:

- Order Number
- Order Date
- Subject
- Order Type
- Issuing Authority
- Employees affected
- Department
- Effective Date
- Status
- Document
- Actions

Do not implement a document management backend at this stage.

Use document-upload/UI placeholders consistent with current ERP behavior.

---

# 26. LEGACY PAYROLL SYSTEM

SMKC already has a legacy payroll/PMS system containing detailed information about permanent employees.

This system will be integrated later.

Do NOT attempt to replace it now.

Do NOT directly migrate payroll functionality into EMS.

Instead, architect the UI assuming that permanent employee information may later be fetched/mapped from this legacy system.

Provide a future-ready employee profile section:

**Legacy Payroll Integration**

Possible fields:

- Payroll Employee ID
- Payroll Number
- Mapping Status
- Last Sync
- Source System

For Phase 1, show:

**Integration Pending**

or mock status only.

EMS should eventually integrate with payroll instead of blindly duplicating its complete salary-processing functionality.

---

# 27. BIOMETRIC ATTENDANCE

Biometric integration is also a future integration.

Do not implement the real API now.

Provide only UI/reference readiness for:

- Biometric ID
- Attendance Department
- Mapping Status
- Source System
- Last Sync

The eventual biometric mapping must not change employee establishment/posting information.

---

# 28. BILINGUAL UI

The proposed EMS should support:

**English + Marathi**

Follow the existing ERP localization system if one exists.

Do not mix translations into business logic.

Examples:

Employee Management System  
कर्मचारी व्यवस्थापन प्रणाली

Employee Directory  
कर्मचारी यादी

Department  
विभाग

Designation  
पदनाम

Current Posting  
सद्य पदस्थापना

Original Appointment  
मूळ / कायम नियुक्ती

Additional Charge  
अतिरिक्त कार्यभार

In-Charge  
प्रभारी

Regular  
नियमित

Department Head  
विभाग प्रमुख

Office Head  
कार्यालय प्रमुख

Branch Head  
शाखा प्रमुख

Municipal Central Establishment Section  
मध्यवर्ती आस्थापना कक्ष

Where possible use proper localization/resource files instead of embedding duplicated language strings throughout views.

---

# 29. UI/UX DESIGN PRINCIPLES

The module represents a government municipal corporation.

The interface should therefore be:

- professional;
- formal;
- administrative;
- readable;
- information-rich;
- consistent;
- efficient for daily staff use;
- suitable for large datasets;
- suitable for desktop usage;
- responsive for tablet where practical.

Avoid:

- flashy startup-style design;
- excessive gradients;
- excessive animations;
- unnecessary oversized cards;
- decorative UI that reduces information density;
- excessive rounded components if not part of existing ERP;
- unrelated visual frameworks;
- unnecessary full-screen modal workflows.

Maintain the existing SMKC ERP theme.

Use consistent:

- fonts;
- colors;
- spacing;
- form inputs;
- buttons;
- table headers;
- breadcrumbs;
- cards;
- icons;
- validation;
- modals;
- alerts;
- menus;
- page titles.

---

# 30. FORM BEHAVIOR

All forms must have consistent behavior.

Include:

- required-field indication;
- field-level validation;
- understandable validation messages;
- Save;
- Save & Continue where appropriate;
- Cancel;
- Reset where appropriate;
- confirmation before destructive/deactivation actions;
- loading/processing state;
- success message;
- error message;
- duplicate-action prevention.

Do not allow repeated clicks on Save to create duplicate records.

Use date pickers consistent with the ERP.

Use searchable dropdowns for long lists where the existing project supports them.

Do not load all 2,108 employees into a basic HTML dropdown.

Employee selection should use a searchable lookup/autocomplete/modal pattern.

---

# 31. LIST / TABLE BEHAVIOR

All major tables should have:

- search;
- filters;
- sorting;
- pagination;
- total result count;
- clear-filter action;
- responsive behavior;
- loading state;
- empty state;
- error state;
- view/action controls.

For large datasets, structure the component so it can later use server-side paging.

Do not design the system assuming all employees will always be loaded in the browser simultaneously.

---

# 32. DETAIL SCREEN BEHAVIOR

Use reusable detail-page patterns.

Examples:

Employee Detail  
Department Detail  
Designation Detail  
Order Detail

Use:

- summary header;
- major status;
- key metadata;
- tabs;
- timeline where applicable;
- related records;
- action menu.

Avoid scattering related employee information across unrelated popup windows.

---

# 33. STATUS BADGES

Use controlled, consistent status indicators.

Examples:

- Active
- Inactive
- Regular
- In-Charge
- Additional Charge
- Deputation
- Contractual
- Honorarium
- Mapping Pending
- Integration Pending
- Relieved

Do not use arbitrary colors for every screen.

Follow current ERP status colors wherever available.

---

# 34. ROLE-BASED UI PREPARATION

Prepare screens for role-based behavior even if final authorization logic comes later.

Expected roles include:

### Commissioner / Administrator

Corporation-wide view.

### Additional Commissioner

Assigned-department view.

### Deputy Commissioner / Controlling Officer

Assigned control-scope view.

### Central Establishment

Primary EMS data-management role.

### Department Head

Department-scoped view and permitted requests/actions.

### Office / Branch Head

Scoped employee and hierarchy view.

### IT System Administrator

Technical configuration/integration administration without automatically granting establishment data-edit powers.

Use the ERP's existing authorization mechanism.

Do not build a completely separate authentication system for EMS.

---

# 35. CURRENT ADMINISTRATIVE HIERARCHY

Use the officer/head hierarchy from Revised Workload Order No. 549/2026 dated 04-08-2026 as reference data for current operational UI.

The specification contains:

- controlling officers;
- department allocations;
- department heads;
- office heads;
- branch heads;
- role;
- official designation;
- charge status;
- officer name;
- contact details.

Use this data to demonstrate the actual current organization screen.

Do not treat the workload order as the complete employee roster.

It represents only current head/officer-level administrative assignments.

---

# 36. CURRENT HIGH-LEVEL CONTROL STRUCTURE

The UI should support the hierarchy beginning from the Municipal Commissioner/Administrator and the controlling officers identified in the current order.

The design must visually support relationships such as:

Commissioner / Administrator

→ Additional Commissioner

→ Deputy Commissioner / Controlling Officer

→ Department / Office / Unit

→ Department Head

→ Sub-Department Head

→ Office Head

→ Branch Head

→ Employees

Not every branch currently has complete subordinate employee data.

The interface must therefore gracefully display partially populated hierarchy trees.

---

# 37. REPORTS UI

Prepare the visual foundation for reports.

Possible initial reports:

- Employee List
- Employment Type Summary
- Department-wise Employee List
- Current Working Department Report
- Parent Department Report
- Employees Working Outside Parent Department
- Additional Charge Report
- Officer Hierarchy Report
- Department Heads Report
- Designation/Cadre Report
- Department Manpower Report
- Employee Position History
- Order History

Use the existing ERP report/export style.

Excel/PDF/Print buttons may initially be UI-ready/placeholders if export infrastructure is not finalized.

---

# 38. MASTER / CONFIGURATION UI

Create UI foundations for future configurable masters such as:

- Employment Type
- Department
- Organizational Unit Type
- Designation
- Charge Nature
- Posting Type
- Order Type
- Employment Status
- Service Class
- Employee Group

Do not unnecessarily hard-code these values throughout the application.

For the current prototype, configuration data may reside in fixture/configuration files.

---

# 39. ERROR AND EMPTY STATES

Do not leave blank areas when data is unavailable.

Examples:

**No employees found for the selected filters.**

**Employee posting information has not yet been mapped.**

**Legacy payroll integration is not configured.**

**Biometric integration is pending.**

**No active additional charge found.**

**Subordinate employee hierarchy will be available after Employee Master/Postings import.**

These messages are preferable to displaying fake data.

---

# 40. CURRENT UI DATA ARCHITECTURE

Because the backend is undecided, structure the implementation approximately as:

UI/Page  
→ Application/ViewModel/Frontend Model  
→ Service Interface  
→ Mock/Fixture Provider

Later:

UI/Page  
→ Application/ViewModel  
→ Service Interface  
→ Real API/Database Provider

Do not bind UI components directly to a particular database schema.

Create data contracts/models representing the domain without forcing a database technology decision.

---

# 41. MOCK DATA FILES

Where technically appropriate, maintain demo/reference data separately.

Example conceptual structure:

`/EMS/Data/Reference/`

- employment-types
- designations
- operational-hierarchy
- controlling-officers
- departments
- sample-employees

Adapt folder names to the existing project's standards.

Reference data and sample/demo employee data must remain distinguishable.

---

# 42. DO NOT BUILD PAYROLL YET

Specifically exclude from this implementation:

- salary calculation;
- pay fixation;
- deductions;
- allowances;
- arrears;
- payslip generation;
- pension processing;
- bank payment files;
- payroll accounting;
- payroll approval;
- payroll database migration.

Only provide future integration points in the employee UI.

---

# 43. DO NOT BUILD FULL RECRUITMENT YET

Do not implement the complete recruitment engine in this UI phase.

Do not implement:

- advertisement workflow;
- candidate application;
- examination;
- merit list;
- selection committee automation.

Keep the designation/rule UI future-ready for these functions.

---

# 44. DO NOT BUILD FULL PROMOTION AUTOMATION YET

Do not implement the final seniority/promotion eligibility engine now.

The Service Rule data may be displayed for reference.

The future EMS will include promotion, departmental examination and eligibility functionality.

The current objective is Employee/Officer/Organization Management UI.

---

# 45. AUDIT-READY UI

Even though final persistence is not implemented, design official data-changing screens with space for:

- Created By
- Created Date
- Modified By
- Modified Date
- Reason
- Order Reference
- Effective Date

This will allow the future audit trail to be integrated without redesigning forms.

---

# 46. MOBILE / RESPONSIVE APPROACH

Primary expected usage is municipal office desktop/laptop.

Optimize primarily for desktop administration.

However:

- navigation should remain usable on tablets;
- tables should scroll properly;
- forms should not break on smaller displays;
- cards should reflow appropriately;
- modal dialogs should remain accessible.

Do not compromise desktop information density merely to make the entire EMS look like a mobile app.

---

# 47. ACCESSIBILITY / USABILITY

Ensure:

- labels are associated with inputs;
- keyboard navigation works reasonably;
- buttons have understandable text/tooltips;
- color is not the only indicator of state;
- Marathi text renders correctly;
- long department/designation names wrap correctly;
- tables remain readable;
- required fields are clear;
- validation messages are understandable.

---

# 48. CURRENT PHASE SCREEN PRIORITY

Implement in this order:

## Priority 1

ERP navigation integration and Municipal Central Establishment entry.

## Priority 2

EMS Dashboard.

## Priority 3

Employee Directory.

## Priority 4

Employee Profile.

## Priority 5

Add/Edit Employee UI.

## Priority 6

Officers & Hierarchy.

## Priority 7

Departments + Department Detail.

## Priority 8

Department Manpower.

## Priority 9

Organization Chart.

## Priority 10

Designation/Cadre Browser.

## Priority 11

Posting UI.

## Priority 12

Additional Charge UI.

## Priority 13

Order Register UI.

## Priority 14

Reports and administration foundations.

---

# 49. REQUIRED CLICK-THROUGH FUNCTIONALITY

This must not be a set of disconnected static screenshots.

Users must be able to:

- enter EMS from the ERP;
- navigate between EMS pages;
- search employees;
- filter employees;
- open employee profiles;
- open departments;
- open officer hierarchy;
- switch organization views;
- open designation details;
- open add/edit forms;
- save mock/demo changes;
- cancel edits;
- validate forms;
- assign mock posting;
- assign mock additional charge;
- relieve mock charge;
- see UI update accordingly.

Use mock/in-memory/local development persistence only as appropriate.

Keep this persistence implementation isolated so it can be replaced later.

---

# 50. EMPLOYEE PROFILE TEST SCENARIO

Include at least one sample employee demonstrating this critical scenario:

Employee is substantively appointed in:

**Department A / Designation A**

but is currently working in:

**Department B / Designation B**

and simultaneously holds:

**Additional Charge in Department C / Designation C**

The Employee Profile, Organization Chart and Department Manpower UI should all correctly represent this scenario.

The original appointment must remain unchanged when current posting or additional charge changes.

---

# 51. ADDITIONAL IMPORTANT TEST SCENARIOS

Demonstrate UI behavior for:

### Scenario 1

Permanent employee with sanctioned/substantive designation and same current posting.

### Scenario 2

Permanent employee currently working outside the parent department.

### Scenario 3

Employee with one additional charge.

### Scenario 4

Employee with multiple simultaneous additional charges.

### Scenario 5

Contractual/Honorarium employee without a sanctioned-post mapping.

### Scenario 6

Officer holding an in-charge department-head position.

### Scenario 7

Officer on deputation.

### Scenario 8

Employee whose payroll integration is pending.

### Scenario 9

Employee whose biometric integration is pending.

### Scenario 10

Department whose complete employee roster has not yet been imported.

---

# 52. UI CONSISTENCY CHECK

Before considering each screen complete, compare it with existing SMKC ERP screens.

Verify:

- header matches;
- sidebar matches;
- page width matches;
- breadcrumb matches;
- font matches;
- form inputs match;
- button sizes match;
- cards match;
- table design matches;
- action menus match;
- modal design matches;
- notification design matches;
- spacing matches;
- icons match.

If the existing ERP has an established pattern, prefer that pattern over inventing a new one.

---

# 53. CODE QUALITY

Follow current repository naming and coding conventions.

Requirements:

- modular components;
- reusable controls;
- no giant page containing all logic;
- no duplicated CSS where avoidable;
- no repeated hard-coded dropdown values;
- no direct data-access logic in views;
- no business logic hidden inside HTML markup;
- no unnecessary dependencies;
- clear models/viewmodels;
- clear service interfaces;
- maintainable mock providers;
- comments where domain behavior is non-obvious.

Do not over-engineer the prototype, but do not write disposable code that must be completely rewritten later.

---

# 54. EXISTING CODE PROTECTION

Before editing shared files, determine whether the modification is genuinely necessary.

Prefer:

- adding new EMS-specific pages/components;
- registering required routes;
- minimally adding the EMS navigation item;
- reusing shared styles.

Avoid:

- rewriting global CSS;
- changing authentication;
- replacing layout files;
- refactoring unrelated modules;
- changing existing API contracts;
- altering existing database access;
- upgrading packages without need.

If a change could impact existing modules, preserve backward compatibility.

---

# 55. FILE / COMPONENT NAMING

Follow the current repository conventions.

Where no relevant convention exists, use understandable names such as:

- EMSDashboard
- EmployeeDirectory
- EmployeeProfile
- EmployeeForm
- OfficerHierarchy
- DepartmentDirectory
- DepartmentDetails
- DepartmentManpower
- OrganizationChart
- DesignationDirectory
- DesignationDetails
- PostingForm
- ChargeAssignmentForm
- OrderRegister

Do not use cryptic generic names such as Page1, Form2, Data1 or NewModule.

---

# 56. FUTURE DATABASE/API READINESS

Although no database/API is being finalized now, the UI models must be compatible with future concepts including:

- Employee
- EmploymentType
- Department
- Designation
- SubstantiveAppointment
- Posting
- ChargeAssignment
- Order
- ReportingRelation
- AttendanceMap
- PayrollMap

Do not collapse all of these concepts into a single Employee screen data object that becomes impossible to normalize later.

---

# 57. LEGACY DATA MIGRATION READINESS

Permanent employee data from the legacy PMS/payroll system will later need to be linked/imported.

Therefore preserve fields/concepts for:

- EMS Employee ID
- Legacy Employee ID
- Payroll Number
- Source System
- Import Status
- Mapping Status

Do not make Payroll Number the permanent universal EMS primary identity.

EMS should eventually use its own stable Employee ID.

---

# 58. INITIAL DASHBOARD VISUAL EXPECTATION

The first EMS screen should immediately communicate that this is an establishment/workforce management system.

Suggested visual hierarchy:

Page Header:

**Municipal Central Establishment Section**  
**Employee Management System**

Subtext:

**SMKC Workforce, Establishment & Organizational Management**

Then:

- KPI summary cards;
- workforce distribution;
- current administrative structure;
- department/employee status;
- quick actions;
- integration/mapping status.

Keep the dashboard practical and administrative.

---

# 59. BREADCRUMB EXAMPLES

Follow existing ERP style.

Conceptually:

Home > Municipal Central Establishment > EMS Dashboard

Home > Municipal Central Establishment > Employees

Home > Municipal Central Establishment > Employees > Employee Profile

Home > Municipal Central Establishment > Departments > Department Details

Actual implementation should follow existing ERP breadcrumb conventions.

---

# 60. PHASE 1 COMPLETION CONDITION

Phase 1 is considered functionally complete when:

1. Municipal Central Establishment appears correctly inside existing SMKC ERP.

2. EMS opens inside the normal ERP shell.

3. EMS UI matches current SMKC ERP styling.

4. Dashboard is functional using known reference/mock data.

5. Employee Directory works.

6. Employee search/filter works.

7. Employee Profile works.

8. Add/Edit Employee UI works using mock data abstraction.

9. Original appointment and current posting are visibly separated.

10. Additional charges are displayed separately.

11. Current officer hierarchy from Order 549/2026 can be viewed.

12. Departments can be browsed.

13. Department details can be opened.

14. Department Manpower UI exists.

15. Organization Chart exists.

16. Sanctioned vs Current Operational views are conceptually separated.

17. 148 designation records can be browsed from reference data.

18. Posting UI is available.

19. Additional Charge UI is available.

20. Order Register UI foundation is available.

21. Payroll and biometric areas clearly show future integration status.

22. No production database architecture has been forced.

23. No current ERP functionality has been broken.

24. No fabricated complete employee roster has been presented as official data.

25. The module is ready for user review and requirement finalization before backend/database implementation.

---

# 61. DEVELOPMENT APPROACH

Do not attempt to generate the entire EMS in one uncontrolled modification.

Implement it incrementally.

For each major step:

1. Inspect existing implementation pattern.
2. Reuse current components.
3. Implement the EMS component/page.
4. Verify routes/navigation.
5. Verify responsive behavior.
6. Verify Marathi text rendering.
7. Verify form behavior.
8. Verify no existing functionality broke.
9. Continue to the next screen.

---

# 62. FIRST RESPONSE / ACTION EXPECTED FROM COPILOT

Before making major implementation changes, inspect the repository and provide a concise technical implementation plan containing:

- existing application technology;
- existing layout structure;
- current UI framework;
- existing reusable components;
- proposed location of EMS files;
- proposed EMS routes;
- how Municipal Central Establishment will be added to navigation;
- how mock/reference data will be isolated;
- what existing styles/components will be reused;
- which files need modification;
- which new files will be created.

Then proceed with implementation.

Do not ask me to redesign the EMS from scratch unless there is a genuine technical blocker.

Use the attached EMS specifications as the business/domain source of truth and this prompt as the **current UI/UX implementation scope**.

---

# 63. FINAL PRINCIPLE

This phase is intended to finalize:

**how the EMS should look,**

**how users should navigate it,**

**what information should be displayed,**

**how employees/officers should be managed,**

**how the SMKC organizational hierarchy should be represented,**

and

**how the future database/API/payroll integrations should plug into the module.**

Do not prematurely lock the project into a final database, payroll architecture or API design.

Build the EMS UI as a clean, maintainable, realistic and fully navigable extension of the current SMKC ERP, suitable for review by SMKC officers before backend implementation begins.