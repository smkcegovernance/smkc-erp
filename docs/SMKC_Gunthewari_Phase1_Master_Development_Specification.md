# SMKC Gunthewari Regularization & Certificate Management Module
## Phase 1 - Master Functional, Workflow, UI/UX and Development Specification

**Organization:** Sangli, Miraj & Kupwad City Municipal Corporation (SMKC)  
**System:** Existing SMKC ERP  
**Department:** Town Planning  
**Database:** Existing Oracle Database - existing `TP` schema  
**Purpose:** Authoritative Phase-1 specification for development and GitHub Copilot implementation.

---

# 1. Purpose of this Document

This document is the single functional source of truth for Phase 1 of the proposed Gunthewari Regularization & Certificate Management Module.

The module must digitize the end-to-end Gunthewari case workflow while keeping the current detailed Architect/Engineer and site-inspection forms largely document-based in Phase 1.

Core Phase-1 principle:

> **Digitize the workflow first. Capture crucial structured data required to run the system smoothly, and retain detailed technical forms/reports as uploaded documents. Full field-level digitization of those technical forms will be taken up in Phase 2.**

The developer/Copilot must not invent a different workflow or convert every paper-form field into a web field in Phase 1.

---

# 2. Source Material and Business Basis

The specification was prepared after studying the actual departmental material supplied for the Gunthewari process, including:

1. Complete existing/offline Gunthewari case file.
2. Current/new Gunthewari SOP.
3. Architect/Engineer Certificate.
4. Architect preliminary Compounding Fee calculation sheet.
5. Architect preliminary Development Charge calculation sheet.
6. Departmental Gunthewari scrutiny/document checklist.
7. Engineer/site-inspection and departmental fee scrutiny report.
8. Existing final Gunthewari certificate and standard conditions.

These source forms explain the present administrative process. Phase 1 does not need to reproduce every field of every paper form.

Where the current SOP and the proposed digital workflow differ, the **approved Phase-1 digital workflow described in this document** is the implementation requirement. In particular, payment is proposed after technical scrutiny and ADTP approval of the payable amount.

---

# 3. Core Architecture Principles

1. This is a module inside the **existing SMKC ERP**, not a separate standalone application.
2. Reuse existing SMKC ERP:
   - authentication;
   - employee/user master;
   - role/permission framework;
   - layout and navigation;
   - forms and controls;
   - grids;
   - buttons;
   - modals;
   - status badges;
   - notifications/toasts;
   - file handling;
   - reporting/export patterns;
   - API conventions;
   - error handling;
   - audit conventions.
3. Use the existing Oracle database and existing `TP` schema.
4. Before creating tables, procedures, APIs or UI components, inspect the repository and existing `TP` schema conventions.
5. A logical prefix such as `GW_` may be used for new Gunthewari objects, but follow existing project naming standards.
6. Do not modify unrelated modules.
7. UI is English-only in Phase 1.
8. Design code/resources so Marathi localization can be added later.
9. BPMS/MahaVastu is a **workflow/interaction reference only**. Do not copy its visual design. UI must remain SMKC ERP-native.
10. The central concept is:

> **One Application = One Permanent Electronic Gunthewari Case File.**

---

# 4. Phase-1 Scope

Phase 1 shall provide:

- public Gunthewari application without account creation;
- mobile OTP verification;
- applicant/property/technical-person essential data;
- structured document upload checklist;
- Architect/Engineer report/certificate uploads;
- preliminary amount summary;
- departmental assignment;
- Draftsman document scrutiny checklist;
- Draftsman planning/eligibility scrutiny;
- Engineer technical/site scrutiny summary;
- Engineer site-inspection report upload;
- departmental fee summary;
- Town Planner review;
- ADTP decision and approved demand;
- applicant-facing deficiency/compliance;
- internal backward movement;
- offline payment/challan workflow;
- Clerk payment verification;
- final certificate generation;
- case movement/history;
- dashboards;
- registers/reports;
- audit trail.

---

# 5. Explicitly Deferred to Phase 2 / Future

Do not expand Phase 1 to include:

- complete digital Architect Certificate form;
- every field of Architect fee-calculation sheets;
- every field of Engineer/site-inspection report;
- detailed applicant-vs-site measurement matrix;
- automatic full statutory fee engine;
- live GIS/DP server integration;
- GPS/mobile field inspection;
- CAD/DWG scrutiny;
- Architect/Engineer online account/registration;
- automatic professional registration validation;
- online payment gateway/accounts integration;
- DSC signing;
- SMS/WhatsApp/email notifications;
- full document-versioning UI;
- Marathi UI;
- online hearing;
- legacy case migration.

Database/API design may provide extension points for these features, but they must not complicate Phase-1 delivery.

---

# 6. User Roles

## 6.1 Public Applicant

No SMKC ERP account.

Access through:
- mobile OTP for new submission;
- Application No. + mobile OTP for later access.

Responsibilities:
- submit application;
- upload prescribed documents;
- view status;
- view deficiencies;
- submit compliance;
- view/download approved payment demand;
- view/download final certificate.

## 6.2 Gunthewari Assignment / Authorized TP User

Existing SMKC ERP login.

Responsibilities:
- receive newly submitted applications;
- assign the application to a Draftsman;
- perform only authorized assignment/configuration actions.

**Important:** The exact designation that performs first assignment is an administrative configuration point. Do not hard-code a designation. Implement permission-based assignment so SMKC can authorize Town Planner or another designated TP user.

## 6.3 Draftsman

Responsibilities:
- official document scrutiny checklist;
- planning/DP scrutiny;
- preliminary eligibility observations;
- forward complete case to Engineer;
- record deficiency recommendation;
- flag potentially non-regularizable cases for senior decision.

Draftsman cannot finally reject an application and cannot issue applicant-facing deficiency directly.

## 6.4 Engineer / Branch Engineer

Responsibilities:
- technical scrutiny;
- review previous Draftsman scrutiny;
- site inspection;
- capture essential site-inspection summary;
- upload complete signed/manual site-inspection/technical scrutiny report;
- capture verified Compounding Fee and Development Charge summary;
- record recommendation;
- forward to Town Planner.

## 6.5 Town Planner

Responsibilities:
- review complete application;
- review Draftsman scrutiny;
- review Engineer/site report;
- verify/recommend amounts;
- record recommendation;
- issue applicant-facing deficiency;
- send application backward internally;
- forward recommendation to ADTP.

## 6.6 ADTP

Responsibilities:
- final technical/regularization decision;
- approve for payment;
- approve final payable amount;
- issue deficiency;
- return application internally;
- reject;
- mark Not Regularizable;
- after verified payment, authorize/generate final certificate.

## 6.7 Clerk

Phase-1 Clerk role is **Payment Verification**, not initial scrutiny.

Responsibilities:
- see ADTP-approved demand;
- record challan/payment information;
- upload challan/payment evidence;
- verify payment;
- flag mismatch/clarification;
- send payment-verified case to ADTP certificate queue.

The Clerk cannot modify the ADTP-approved demand amount.

---

# 7. Final Phase-1 Workflow

```text
PUBLIC APPLICATION
    |
    v
Mobile OTP Verification
    |
    v
Applicant + Property + Technical Person Data
    |
    v
Document Uploads
Architect/Engineer Certificate
Plans/Supporting Documents
Architect Preliminary Fee Documents
    |
    v
System Completeness Checklist
    |
    v
Preview + OTP-confirmed Final Submission
    |
    v
APPLICATION LOCKED
    |
    v
AUTHORIZED ASSIGNMENT USER
Assign Draftsman
    |
    v
DRAFTSMAN
Official Document Scrutiny Checklist
+ Planning / Eligibility Scrutiny
    |
    v
ENGINEER
Technical Scrutiny
Site Inspection
Essential Site Summary
Full Site Inspection Report Upload
Verified Fee Summary
    |
    v
TOWN PLANNER
Review + Amount Verification + Recommendation
    |
    v
ADTP
Decision + Final Payable Amount Approval
    |
    v
APPROVED FOR PAYMENT
System Generates Demand
    |
    v
CITIZEN PAYS OFFLINE
Cash / Challan as per existing process
    |
    v
CLERK
Payment/Challan Verification
    |
    v
PAYMENT VERIFIED
    |
    v
ADTP
Certificate Preview + Authorization
    |
    v
FINAL GUNTHEWARI CERTIFICATE
    |
    v
Electronic Archive + Applicant Download
```

---

# 8. Public Application

## 8.1 Public Authentication

- No citizen account creation.
- Mobile number is mandatory.
- Mobile OTP verification is mandatory.
- Later access uses Application No. + registered mobile OTP.

## 8.2 Main Applicant

The name entered in **Applicant Name** is treated as the principal applicant.

## 8.3 Application Lock

Before final submission:
- applicant may save/edit according to existing implementation capability.

After final submission:
- original application fields are immutable;
- original uploaded documents are immutable;
- department users cannot edit original citizen submission;
- corrections occur only through deficiency/compliance/additional records.

---

# 9. Essential Public Application Fields

Do not overbuild the public form. Capture fields required for identification, workflow, scrutiny, search, reporting and certificate generation.

## 9.1 System Fields

- Application ID
- Application Number
- Application Date
- Current Status
- Current Stage
- Registered Mobile

## 9.2 Applicant

- Applicant Full Name
- Mobile Number
- Alternate Mobile - optional
- Email - optional
- Correspondence Address
- Property Owner Name if different
- Applicant relationship/category if required

## 9.3 Property Identification

- Ward
- Village / Mouje
- Gat No. - where applicable
- Survey No. - where applicable
- Hissa / Subdivision No. - where applicable
- Plot No.
- CTS / City Survey No. - where applicable
- Property No. - where available
- Property Address
- Landmark

Use conditional fields. Do not force every identifier when it is not applicable.

## 9.4 Basic Plot / Construction Data

- Plot Area
- Area Unit
- Existing Construction - Yes/No
- Primary Building Use:
  - Residential
  - Commercial
  - Industrial
  - Mixed
  - Other
- Total Existing Built-up Area - where applicable
- Number of Floors - where applicable
- Construction existed before applicable statutory cutoff - Yes/No

## 9.5 Location

- Latitude - if provided
- Longitude - if provided
- Location/Google Map document upload

No live GIS integration in Phase 1.

## 9.6 Architect / Registered Engineer

No separate professional login in Phase 1.

Capture:
- Technical Person Name
- Type - Architect / Registered Engineer
- Licence/Registration No.
- Licence/Registration Date - where available
- Mobile
- Email - optional
- Office Address - optional

No online registration validation in Phase 1.

---

# 10. Architect / Engineer Documents - Phase 1

The detailed forms supplied to the project are reference documents. Phase 1 uses **structured summary + full document upload**.

## 10.1 Architect / Engineer Certificate

Structured fields:
- Technical Person Name
- Type
- Licence/Registration No.
- Licence/Registration Date
- applicant/property references auto-populated where relevant

Mandatory upload:
- Signed Architect / Engineer Certificate

Do not recreate the entire declaration as a digital form in Phase 1.

## 10.2 Preliminary Compounding Fee

Structured fields:
- Preliminary Compounding Fee Amount
- Calculation Date

Mandatory/applicable upload:
- Architect Preliminary Compounding Fee Calculation Sheet

Do not digitize every fee row in Phase 1.

## 10.3 Preliminary Development Charge

Structured fields:
- Preliminary Development Charge Amount
- Calculation Date
- Primary Building Use

Mandatory/applicable upload:
- Architect Preliminary Development Charge Calculation Sheet

## 10.4 Preliminary Total

System may display:

`Architect Preliminary Total = Preliminary Compounding Fee + Preliminary Development Charge`

This is not an official demand.

---

# 11. Public Document Upload Checklist

Do not use one generic upload box.

Use a document master with individual document types.

Phase-1 document categories should include, subject to applicability:

1. Proof that plot/construction existed before the prescribed cutoff date.
2. Ownership / lawful possession document.
3. Latest 7/12 extract / applicable land record.
4. Mutation/Ferfar record where applicable.
5. Certified Hissa/subdivision map where applicable.
6. Existing Layout / Existing Drawing.
7. Existing Construction Plan / Open Plot Plan.
8. Correction / Rectification Plan.
9. Geotagged property/construction photograph.
10. Structural Stability Certificate where construction exists/applicable.
11. Certified Google/Location Map with coordinates.
12. Architect / Engineer Certificate.
13. Architect Preliminary Compounding Fee Calculation.
14. Architect Preliminary Development Charge Calculation.
15. Affidavit / Indemnity / Responsibility Certificate.
16. Consent / possession / transfer undertaking for affected area where applicable.
17. Other supporting document.

Allowed Phase-1 file types:
- PDF
- JPG
- JPEG
- PNG

File size limits must follow existing SMKC ERP/file-storage standards.

---

# 12. Two-Level Checklist Design

This is a critical Phase-1 control.

## 12.1 Level 1 - System Submission Completeness Checklist

During public submission the system checks whether required uploads are present.

It answers:

> **Has the required document been uploaded?**

Statuses:
- Uploaded
- Missing
- Not Applicable

Mandatory missing documents block final submission.

Conditional documents are required only when relevant application conditions apply.

The system freezes a submission checklist snapshot when the application is finally submitted.

## 12.2 Level 2 - Draftsman Official Document Scrutiny Checklist

After assignment, the Draftsman performs the official departmental scrutiny.

It answers:

> **Is the submitted document acceptable for processing?**

For each document display:

- Document Type
- Submitted - Yes/No
- View
- Submission Date
- Scrutiny Status
- Scrutiny Remark

Scrutiny statuses:
- Accepted
- Deficient
- Not Applicable

`Deficient` requires a remark.

Do not use a single Yes/No field because it is ambiguous.

## 12.3 Checklist Outcome

Draftsman result:

- Complete - Forward to Engineer
- Deficiencies Found - Recommend Deficiency
- Potentially Not Regularizable - Refer for Senior Decision

Draftsman does not finally reject the case.

## 12.4 Checklist History

Completed checklist rounds are immutable.

If compliance is received:
- do not overwrite Round 1;
- create Compliance Scrutiny Round 1, Round 2, etc.

Store:
- scrutinized by;
- date/time;
- total documents;
- accepted count;
- deficient count;
- N/A count;
- result;
- remarks.

---

# 13. Draftsman Planning / Eligibility Scrutiny

Capture only essential structured fields in Phase 1.

Suggested checks:

- Reservation affected - Yes/No/Unknown
- DP Road affected - Yes/No/Unknown
- Blue Line affected - Yes/No/Unknown
- Red Line affected - Yes/No/Unknown
- Buffer Zone affected - Yes/No/Unknown
- Public-purpose impact - Yes/No/Unknown
- Other planning restriction - Yes/No
- Planning Observation
- Preliminary Eligibility Result

Result:
- Clear for Engineer Scrutiny
- Observation Exists
- Potentially Not Regularizable

The Draftsman may upload:
- marked plan/map;
- DP/planning reference;
- departmental supporting document.

These uploads are optional unless department policy requires them.

No live GIS/DP integration in Phase 1.

---

# 14. Engineer / Site Inspection - Phase 1

Do not recreate the complete paper Engineer/site-inspection report online.

Capture only crucial operational fields and upload the full completed report.

## 14.1 Structured Fields

- Site Inspection Date
- Engineer Name - auto from logged-in ERP user
- Site Inspection Completed - Yes/No
- Property Found at Site - Yes/No
- Submitted Documents Verified - Yes/No
- Submitted Plan Broadly Matches Site - Yes/No
- Major Discrepancy Found - Yes/No
- Engineer Brief Observation
- Engineer Recommendation:
  - Recommended
  - Recommended with Observation
  - Correction Required
  - Not Recommended
- Engineer Verified Compounding Fee
- Engineer Verified Development Charge
- Engineer Total Calculated Amount - system calculated

## 14.2 Mandatory Engineer Upload

- Complete Site Inspection / Technical Scrutiny Report PDF

Where maintained separately:
- Departmental Compounding/Development Charge Calculation/Scrutiny Sheet

Optional:
- separate site photographs;
- technical supporting documents.

## 14.3 Amount Principle

Engineer does not overwrite Architect preliminary amounts.

Display both:

- Architect Preliminary Compounding Fee
- Architect Preliminary Development Charge
- Architect Preliminary Total

and:

- Engineer Verified Compounding Fee
- Engineer Verified Development Charge
- Engineer Verified Total

---

# 15. Town Planner Review

Town Planner sees the entire electronic case file.

Structured fields:

- Draftsman Scrutiny Reviewed - Yes/No
- Engineer Report Reviewed - Yes/No
- Architect Documents Reviewed - Yes/No
- Compounding Fee Verified/Recommended
- Development Charge Verified/Recommended
- Total Recommended Amount - calculated
- TP Recommendation
- TP Remarks

Actions:
- Forward to ADTP
- Issue Applicant Deficiency
- Return Internally
- Recommend Not Regularizable / Rejection
- Add Internal Remark
- Add optional supporting document

Town Planner must not edit previous officers' records.

---

# 16. ADTP Decision and Demand Approval

ADTP sees the complete file.

Structured fields:

- Application Decision
- Approved Compounding Fee
- Approved Development Charge
- Total Approved Demand
- ADTP Remarks
- Additional Certificate Condition - optional

Possible actions:
- Approve for Payment
- Issue Deficiency
- Return Internally
- Reject
- Not Regularizable

When `Approve for Payment` is selected:
- approved amount becomes immutable except through an authorized correction/revision process;
- system generates official demand;
- application status becomes Approved for Payment / Payment Pending.

---

# 17. Financial Amount History

Never overwrite earlier values.

Maintain separate values/stages:

1. Architect Preliminary Compounding Fee
2. Architect Preliminary Development Charge
3. Architect Preliminary Total
4. Engineer Verified Compounding Fee
5. Engineer Verified Development Charge
6. Engineer Verified Total
7. Town Planner Recommended Compounding Fee
8. Town Planner Recommended Development Charge
9. Town Planner Recommended Total
10. ADTP Approved Compounding Fee
11. ADTP Approved Development Charge
12. ADTP Approved Demand Total
13. Citizen Paid Amount
14. Clerk Verified Amount

Every stage should record:
- user;
- date/time;
- remark;
- supporting document where applicable.

---

# 18. Payment Demand

After ADTP approves for payment, generate a demand containing at minimum:

- Demand No.
- Application No.
- Applicant Name
- Property reference
- Compounding Fee
- Development Charge
- other approved component if legitimately configured
- Total Approved Amount
- Approval Date
- Payment instructions
- Challan/offline payment instructions
- demand status

Applicant can access the demand using Application No. + OTP.

Payment remains offline in Phase 1.

---

# 19. Clerk Payment Verification

The Clerk sees:

- Application No.
- Demand No.
- ADTP Approved Demand Amount - read-only
- applicant/property summary

Clerk enters:

- Challan No.
- Challan Date
- Amount Paid
- Payment Date
- Receipt No. - if applicable
- Payment Mode
- Bank/Collection reference - where applicable
- Verification Remarks
- Payment Verified - Yes/No

Mandatory upload:
- Paid Challan / Payment Receipt

Optional:
- additional payment supporting document.

## 19.1 Payment Mismatch

If paid amount does not match the approved demand:
- do not allow normal Payment Verified;
- mark `Payment Mismatch / Clarification Required`;
- Clerk cannot edit approved demand;
- route to authorized senior workflow as configured.

## 19.2 Certificate Gate

Certificate generation must be blocked unless payment is successfully verified.

---

# 20. Deficiency and Compliance

Only Town Planner and ADTP may issue applicant-facing deficiencies in Phase 1.

Draftsman/Engineer may:
- record internal observations;
- recommend deficiency;
- forward for senior action.

Deficiency must contain:
- Deficiency No./Round
- Date
- Issued By
- Items/Reasons
- Required Documents/Compliance
- Remarks
- Status

Applicant accesses deficiency using:
- Application No.
- Mobile OTP

Applicant may:
- submit written compliance;
- upload requested documents;
- upload revised/corrected documents.

Original application/documents remain unchanged.

Store compliance as new records linked to the deficiency round.

Support multiple rounds.

---

# 21. Internal Backward Movement

Only:
- Town Planner
- ADTP

may send a file backward internally.

Return requires:
- Return To Role/User
- Reason
- Detailed Remark
- Date/Time
- Returned By

Earlier actions remain immutable.

After correction, the case resumes the normal hierarchy from that stage.

Example:

`ADTP -> Draftsman -> Engineer -> Town Planner -> ADTP`

Do not send corrected case directly from Draftsman back to ADTP.

---

# 22. Remarks

Maintain separate concepts:

## 22.1 Internal Remarks
Visible to authorized departmental users.

## 22.2 Applicant-Facing Deficiency/Communication
Visible to applicant through OTP portal.

Do not expose internal officer remarks to the applicant unless explicitly marked applicant-visible.

Previous remarks are immutable.

---

# 23. Hearing

No online hearing module in Phase 1.

If a hearing occurs offline:
- officer records hearing/decision as remark;
- supporting order/document may be uploaded;
- date/reference may be captured.

---

# 24. Final Outcomes

Keep distinct statuses:

- Approved
- Certificate Issued
- Rejected
- Not Regularizable
- Applicant Withdrawn
- Closed Due to Non-Compliance

Do not collapse them into one generic Closed status.

---

# 25. Suggested Processing Statuses

Use a controlled status master. Suggested statuses include:

- Draft
- OTP Verified
- Submitted
- Pending Assignment
- Assigned to Draftsman
- Under Draftsman Scrutiny
- Draftsman Scrutiny Complete
- Under Engineer Scrutiny
- Site Inspection Pending
- Site Inspection Completed
- Under Town Planner Scrutiny
- Under ADTP Scrutiny
- Internally Returned
- Compliance Required
- Compliance Submitted
- Compliance Under Review
- Approved for Payment
- Payment Pending
- Payment Verification Pending
- Payment Mismatch / Clarification Required
- Payment Verified
- Pending Certificate Generation
- Certificate Issued
- Rejected
- Not Regularizable
- Applicant Withdrawn
- Closed Due to Non-Compliance

Status transitions must be controlled by backend business rules, not only UI buttons.

---

# 26. Final Certificate

Use the department-approved final Gunthewari certificate as the Phase-1 output model.

The generated certificate should preserve the approved Marathi legal/administrative wording even though the Phase-1 UI is English.

Certificate concept:
- Page 1 - certificate/property/approval information;
- Page 2 - standard terms and conditions.

Do not allow Page 1 to be issued without the standard conditions.

## 26.1 Dynamic Data

At minimum:
- Certificate No.
- Application No.
- Proposal/department reference where required
- Applicant Name
- Survey/Gat No.
- Hissa No.
- Plot No.
- Village
- approved/final area
- approval date
- issue date
- issuing authority
- additional case-specific condition, if any

Use final verified/approved property values, not blindly the original applicant values.

## 26.2 Certificate Authority

ADTP is the final certificate authorization/generation stage in the proposed workflow.

## 26.3 Standard Conditions

Maintain standard certificate conditions in a versioned template/master.

Standard conditions must not be freely edited case-by-case.

Allow:
- optional Additional Certificate Condition.

## 26.4 Certificate Immutability

Once issued:
- preserve generated PDF;
- preserve data snapshot;
- preserve template version;
- preserve issue metadata;
- do not silently regenerate using changed master data.

Certificate statuses may include:
- Issued
- Cancelled
- Superseded - future if required

Never delete historical certificate records.

## 26.5 DSC

Phase 1 may generate an unsigned system certificate according to approved operational practice.

Keep architecture ready for future DSC without implementing DSC now.

---

# 27. Numbering

Maintain separate identifiers:

- Application No.
- Demand No.
- Certificate No.
- internal proposal/reference number where required

Do not reuse Application No. as Certificate No.

Number formats/prefixes must be configurable and follow SMKC requirements.

---

# 28. Phase-1 Document Responsibility Matrix

| Role | Document Responsibility |
|---|---|
| Applicant | Ownership/land records, cutoff evidence, plans, Architect/Engineer certificate, Architect preliminary fee sheets, structural/location/affidavit/other prescribed documents |
| Draftsman | Optional marked DP/planning map, planning reference/supporting document |
| Engineer | Mandatory complete Site Inspection/Technical Scrutiny Report; departmental fee scrutiny/calculation document where separate; optional technical evidence/photos |
| Town Planner | Optional technical/planning note/supporting document |
| ADTP | Optional separate approval/supporting document; final certificate is normally system-generated |
| Applicant during Compliance | Requested/revised documents and written compliance |
| Clerk | Mandatory paid challan/payment receipt; optional additional payment proof |
| System | Submission acknowledgement, demand, final certificate, workflow/audit records |

Rule:

> **The user who creates/receives a document uploads it once. Later officers review the same stored document instead of uploading duplicates.**

---

# 29. Electronic Case File / Case Workspace

All departmental roles should work from a common BPMS-style case workspace inside SMKC ERP.

Suggested header:

`Application No. | Applicant | Ward | Village | Survey/Gat | Current Status | Current Stage | Pending Days`

Suggested tabs:

1. Summary
2. Application
3. Property
4. Documents
5. Document Checklist
6. Planning Scrutiny
7. Engineer / Site Inspection
8. Amount / Demand
9. Deficiency / Compliance
10. Payment
11. Remarks
12. Movement History
13. Certificate

Tabs/actions are permission-based.

Users should not need to navigate across unrelated pages to understand one case.

---

# 30. Proposed Screens / Routes

Working development estimate: **26 primary functional screens/routes**, assuming a separate authorized assignment function.

## Public - 6

1. Public Landing / Instructions
2. Mobile OTP Verification
3. New Application Form - multi-step
4. Application Preview & Final Submission
5. Submission Acknowledgement
6. Track Application / Compliance / Demand / Certificate Portal

## Common Departmental - 7

7. Gunthewari Dashboard
8. Application Work Queue
9. Application Search / Register
10. Case Workspace / Summary
11. Document Viewer / Document Workspace
12. Previous Remarks / Case History
13. Movement / Workflow History

## Role Processing - 10

14. New Application Assignment
15. Draftsman Document Scrutiny Checklist
16. Draftsman Planning / Eligibility Scrutiny
17. Engineer Technical Scrutiny
18. Engineer Site Inspection Summary & Report Upload
19. Engineer Amount Assessment
20. Town Planner Review & Recommendation
21. ADTP Decision & Demand Approval
22. Create Applicant Deficiency
23. Compliance Review
24. Clerk Payment / Challan Verification

## Certificate / MIS - 2

25. Certificate Preview & Generation
26. Reports / MIS / Certificate Register

Implementation may combine closely related routes into tabs/components where this better matches existing ERP architecture. Do not create unnecessary separate pages merely to reach the numeric estimate.

---

# 31. Dashboard Requirements

Dashboard should be role-aware.

Useful cards/counts:

- New Submitted
- Pending Assignment
- Under Draftsman
- Under Engineer
- Site Inspection Pending
- Under Town Planner
- Under ADTP
- Compliance Required
- Compliance Submitted
- Approved for Payment
- Payment Pending
- Payment Verification Pending
- Payment Verified
- Pending Certificate
- Certificates Issued
- Rejected
- Not Regularizable
- Aging cases

Show only information appropriate to the user's role.

---

# 32. Reports / MIS

At minimum provide/filter/export capability for:

1. Application Register
2. Date-wise Applications
3. Ward-wise Applications
4. Village-wise Applications
5. Survey/Gat-wise Applications
6. Pending by Stage
7. Pending by Officer
8. Aging Report
9. Draftsman Workload
10. Engineer Workload
11. Town Planner Pending
12. ADTP Pending
13. Site Inspection Pending/Completed
14. Deficiency Register
15. Compliance Pending/Received
16. Internally Returned Cases
17. Approved Cases
18. Rejected Cases
19. Not Regularizable Cases
20. Applicant Withdrawn
21. Closed Due to Non-Compliance
22. Architect Preliminary Amount Report
23. Engineer Verified Amount Report
24. TP Recommended Amount Report
25. ADTP Approved Demand Register
26. Payment Pending
27. Payment Verification Pending
28. Payment Verified
29. Demand vs Paid Reconciliation
30. Clerk Payment Verification Report
31. Certificate Register
32. Detailed Case Movement History
33. Average Processing Time
34. Monthly MIS
35. User/Officer Productivity

Reuse existing ERP export/report standards.

---

# 33. Audit and Immutability

Every significant action must be auditable.

Audit:
- OTP verification;
- submission;
- assignment/reassignment;
- document upload;
- document scrutiny;
- planning scrutiny;
- site inspection;
- Engineer recommendation;
- fee values;
- TP recommendation;
- ADTP decision;
- internal return;
- deficiency issue;
- compliance submission;
- demand generation;
- payment entry;
- payment verification;
- certificate generation;
- certificate issue;
- configuration/master changes.

Store:
- user ID;
- role;
- action;
- previous state where relevant;
- new state;
- date/time;
- remarks;
- IP/device information if existing ERP audit framework supports it.

Do not allow ordinary users to delete audit history.

---

# 34. Suggested Data Model

The developer must inspect existing `TP` schema first. The following is logical guidance, not permission to blindly create all tables.

Possible objects:

- `GW_APPLICATION`
- `GW_APPLICANT`
- `GW_PROPERTY`
- `GW_TECHNICAL_PERSON`
- `GW_DOCUMENT_MASTER`
- `GW_APPLICATION_DOCUMENT`
- `GW_DOCUMENT_SCRUTINY`
- `GW_DOCUMENT_SCRUTINY_ROUND`
- `GW_DP_SCRUTINY`
- `GW_ENGINEER_SCRUTINY`
- `GW_SITE_INSPECTION`
- `GW_FEE_ASSESSMENT`
- `GW_DEMAND`
- `GW_PAYMENT`
- `GW_REMARK`
- `GW_WORKFLOW_HISTORY`
- `GW_DEFICIENCY`
- `GW_DEFICIENCY_ITEM`
- `GW_COMPLIANCE`
- `GW_COMPLIANCE_DOCUMENT`
- `GW_RETURN_HISTORY`
- `GW_CERTIFICATE`
- `GW_CERTIFICATE_TEMPLATE`
- `GW_STATUS_MASTER`
- `GW_ROLE_CONFIG`
- `GW_WARD_OFFICER_MAPPING`
- `GW_CONFIG`
- `GW_AUDIT_LOG`

Normalize/reuse existing ERP masters for:
- employees;
- users;
- departments;
- wards;
- villages;
- roles;
- file storage;
- common status/configuration,
where available.

Do not duplicate existing master data unnecessarily.

---

# 35. Fee Assessment Data Principle

`GW_FEE_ASSESSMENT` or equivalent should support stage/version rather than one editable amount.

Suggested stage codes:

- ARCHITECT_PRELIMINARY
- ENGINEER_VERIFIED
- TP_RECOMMENDED
- ADTP_APPROVED

Each assessment stores:
- Compounding Fee
- Development Charge
- Other approved component if applicable
- Total
- Assessment Date
- Assessed By
- Remark
- Supporting Document
- Version/Stage

Earlier assessment is never overwritten.

---

# 36. Document Model

Each document should store:

- Document ID
- Application ID
- Document Type
- Document Category
- Uploaded By
- Upload Role
- Upload Date/Time
- Original File Name
- Stored File Reference
- MIME/File Type
- File Size
- Submission/Compliance Round
- Active/Current Indicator if required
- Hash/checksum if supported
- Remarks
- Source Stage

Do not physically overwrite original files when revised compliance documents arrive.

---

# 37. Security and Permissions

Enforce permissions at API/backend level, not only by hiding buttons.

Examples:

- public user can access only application linked to Application No. + verified mobile OTP;
- Draftsman cannot approve demand;
- Engineer cannot alter Draftsman completed checklist;
- Clerk cannot alter approved demand;
- only TP/ADTP can issue applicant-facing deficiency;
- only TP/ADTP can return internally;
- only ADTP can perform final approval/certificate authorization;
- certificate cannot generate without verified payment;
- no role can edit original submitted application after final submission.

Reuse existing ERP authorization framework.

---

# 38. Important Validation Rules

At minimum:

- valid mobile format;
- OTP verification before final submission;
- required applicant/property fields;
- conditional property identifiers;
- numeric area/amount validation;
- mandatory documents based on document master/applicability;
- final submission confirmation;
- immutable submission after final submit;
- Draftsman cannot complete checklist with unreviewed required items;
- `Deficient` checklist item requires remark;
- Engineer site inspection report required before forwarding;
- Engineer verified amount fields required before TP where applicable;
- TP recommendation required;
- ADTP approved amount required for Approve for Payment;
- Clerk paid amount required;
- challan upload required before payment verification;
- mismatch handling;
- certificate blocked until payment verified.

---

# 39. UI/UX Requirements

1. Follow existing SMKC ERP styling.
2. Compact professional municipal-office UI.
3. Avoid unnecessary whitespace.
4. Use clear status badges.
5. Use sticky application header where existing frontend architecture allows.
6. Show current stage and pending duration prominently.
7. Keep important actions in consistent locations.
8. Use tabs/sections instead of extremely long pages.
9. Document viewer should allow officers to review documents without losing case context.
10. Use side-by-side summary where useful:
    - submitted amount vs verified amount;
    - document submitted vs scrutiny result.
11. Confirmation required for irreversible actions.
12. Remarks required for return/rejection/deficiency.
13. Avoid duplicate data entry by auto-populating applicant/property data into later stages.
14. Preserve previous officer work visibly.
15. Do not copy BPMS visual styling; copy only useful case-processing interaction concepts.

---

# 40. Work Queue UX

Each departmental user should have a work queue with filters such as:

- My Pending
- New
- Returned to Me
- Compliance Received
- Forwarded
- Completed
- Aging
- Status
- Ward
- Village
- Application No.
- Applicant
- Survey/Gat
- Date Range

Role-specific default queue should show actionable cases first.

---

# 41. Case History

Every officer should be able to see previous processing.

History should show:

- Date/Time
- From Stage/User
- Action
- To Stage/User
- Status
- Remark
- related deficiency/return/payment/certificate reference where applicable

History is read-only.

---

# 42. Application Search

Search should support useful identifiers:

- Application No.
- Applicant Name
- Mobile
- Ward
- Village
- Survey No.
- Gat No.
- Hissa
- Plot No.
- Certificate No.
- Demand No.
- Status
- Date range

Follow existing ERP search/grid conventions.

---

# 43. Applicant Tracking Portal

After submission, applicant uses Application No. + OTP.

Display:

- Application No.
- submission date;
- current public-facing status;
- deficiency, if any;
- compliance action, if allowed;
- approved payment demand;
- payment verification status;
- final certificate when issued.

Do not expose:
- internal officer remarks;
- internal return notes;
- confidential administrative data.

---

# 44. Public Status Wording

Internal statuses may be detailed. Public statuses should remain understandable, for example:

- Application Submitted
- Under Department Scrutiny
- Additional Information Required
- Compliance Received
- Approved for Payment
- Payment Verification Pending
- Payment Verified
- Certificate Under Preparation
- Certificate Issued
- Rejected
- Not Regularizable
- Closed

Map internal statuses to public-friendly labels.

---

# 45. Application Withdrawal / Non-Compliance

Provide controlled workflows for:

## Applicant Withdrawn
Record:
- request/reference;
- date;
- approving/closing officer;
- reason;
- supporting document if any.

## Closed Due to Non-Compliance
Record:
- deficiency round/reference;
- due/decision basis;
- closure remark;
- authorized officer;
- date.

Do not delete the application.

---

# 46. Error / Edge Cases

The implementation must handle:

- duplicate final-submit attempts;
- OTP expiration/resend;
- invalid/missing document;
- upload failure;
- user session expiry;
- reassignment after officer transfer;
- officer absent/role changed;
- application returned multiple times;
- multiple deficiency rounds;
- applicant uploads wrong compliance document;
- payment amount mismatch;
- duplicate challan number where applicable;
- certificate generation failure;
- attempted duplicate certificate generation;
- application already closed;
- concurrent officer actions;
- database/API failure.

Use transactions and idempotent server-side controls for irreversible actions.

---

# 47. Phase-1 Configuration / Masters

Prefer configuration rather than hard-coding for:

- application numbering;
- demand numbering;
- certificate numbering;
- document types;
- mandatory/conditional document rules;
- allowed file types;
- maximum file size;
- statuses;
- role/action mapping;
- certificate template version;
- standard certificate conditions;
- issuing authority;
- payment modes;
- ward/officer mapping for future use;
- cutoff/reference dates where legally configurable.

Restrict master changes to authorized administration.

---

# 48. Performance / Maintainability

- Use existing ERP architecture.
- Avoid loading all large documents in list screens.
- Paginate grids.
- Use server-side filtering where existing architecture supports it.
- Reuse file storage.
- Avoid base64 document storage in normal transactional payloads unless existing architecture requires it.
- Log failures.
- Use database transactions for workflow actions.
- Avoid duplicated business logic across UI and API.
- Put authoritative transition/permission rules server-side.

---

# 49. Development Sequence

Copilot/developer should implement incrementally.

Recommended order:

1. Inspect repository and `copilot-instructions.md`.
2. Inspect existing TP module/schema.
3. Identify reusable similar workflow module.
4. Confirm architecture and naming.
5. Prepare gap analysis.
6. Prepare DB change plan.
7. Implement masters/configuration.
8. Implement application + OTP.
9. Implement document upload/completeness checklist.
10. Implement assignment.
11. Implement Draftsman official checklist/planning scrutiny.
12. Implement Engineer scrutiny/report/amount summary.
13. Implement TP review.
14. Implement ADTP decision/demand.
15. Implement applicant deficiency/compliance.
16. Implement payment verification.
17. Implement certificate.
18. Implement history/audit.
19. Implement dashboards/reports.
20. Perform role/permission testing.
21. Perform end-to-end UAT.
22. Optimize and harden.

Do not attempt the entire module as one uncontrolled code change.

---

# 50. UAT - Minimum End-to-End Scenarios

Test at minimum:

1. Valid application -> complete scrutiny -> approved demand -> payment -> certificate.
2. Missing mandatory document blocks submission.
3. Draftsman marks document deficient.
4. TP issues deficiency -> applicant submits compliance -> case resumes.
5. Draftsman flags potentially non-regularizable case -> senior decision.
6. Engineer uploads site report and changes verified amount from Architect preliminary amount.
7. TP recommends a different amount.
8. ADTP approves final amount.
9. ADTP returns case to Engineer.
10. ADTP returns case to Draftsman and case flows Draftsman -> Engineer -> TP -> ADTP.
11. Applicant submits multiple compliance rounds.
12. Clerk enters payment mismatch.
13. Certificate generation blocked before payment verification.
14. Certificate generation allowed after verified payment.
15. Issued certificate cannot be silently overwritten.
16. Unauthorized role attempts restricted action.
17. Original application cannot be edited after final submission.
18. Original document remains after compliance document is uploaded.
19. Complete movement history is visible to authorized officers.
20. Public portal does not expose internal remarks.

---

# 51. Phase-1 Acceptance Criteria

Phase 1 is acceptable only when:

- citizen can complete application with OTP;
- required documents are validated;
- submission becomes immutable;
- application can be assigned;
- Draftsman can complete official checklist and planning scrutiny;
- Engineer can complete essential scrutiny and upload full report;
- fee values remain stage-wise and auditable;
- TP can review/deficiency/return/recommend;
- ADTP can approve demand/reject/not-regularizable/return;
- citizen can access demand;
- Clerk can verify offline payment;
- certificate is blocked until verified payment;
- ADTP can generate final certificate;
- applicant can download issued certificate;
- previous actions/documents remain available;
- role permissions are enforced;
- dashboards/reports work;
- audit trail is complete;
- existing ERP functionality remains unaffected.

---

# 52. Phase-2 Upgrade Path

Phase 2 may progressively replace uploaded technical forms with structured digital forms.

Potential Phase-2 scope:

- full Architect Certificate digital form;
- detailed Architect Compounding Fee rows;
- detailed Architect Development Charge rows;
- full Engineer site-inspection fields;
- plot dimensions/boundaries;
- road-width comparisons;
- open-space checks;
- margin measurements;
- applicant vs site measurements;
- automatic fee calculation;
- refund/additional recovery logic;
- geotag/GPS inspection;
- GIS/DP integration;
- CAD drawing support;
- professional registry validation;
- online payment;
- DSC;
- notifications;
- Marathi localization;
- advanced document versioning.

Phase-1 database design should not prevent these additions.

---

# 53. Non-Negotiable Business Rules

1. Original final-submitted application is immutable.
2. Original uploaded documents are never overwritten.
3. Document completeness and document acceptability are separate concepts.
4. System generates completeness checklist; Draftsman performs official scrutiny checklist.
5. Draftsman cannot finally reject.
6. Only TP/ADTP issue applicant-facing deficiency.
7. Only TP/ADTP perform backward internal return.
8. Previous officer work remains visible and immutable.
9. Architect preliminary amount is not official demand.
10. Engineer, TP and ADTP amounts are separately recorded.
11. ADTP-approved demand is the official payment basis.
12. Clerk cannot change approved demand.
13. Payment must be verified before certificate.
14. Certificate is generated/authorized at ADTP stage.
15. Issued certificate is immutable and archived.
16. Detailed Architect/Engineer paper forms remain uploads in Phase 1, with only crucial structured fields.
17. Full detailed form digitization belongs to Phase 2.
18. Backend enforces workflow/permissions.
19. Existing SMKC ERP conventions take precedence over invented architecture.
20. No unrelated existing code should be changed.

---

# 54. GitHub Copilot / Developer Instructions

Before writing code:

1. Read `.github/copilot-instructions.md` completely.
2. Read this specification completely.
3. Inspect the existing repository.
4. Identify the actual technology stack.
5. Inspect authentication and authorization.
6. Inspect SMKC ERP layout/components.
7. Inspect existing Town Planning functionality.
8. Inspect existing Oracle `TP` schema naming and data-access patterns.
9. Find a similar workflow/case-management module if one exists.
10. Inspect file upload/storage implementation.
11. Inspect report/export implementation.
12. Inspect audit/logging implementation.
13. Inspect current API/controller/service/repository conventions.

Then produce:

- repository findings;
- reusable components/modules;
- proposed DB changes;
- proposed API changes;
- proposed frontend routes/components;
- workflow/state-machine mapping;
- role/permission mapping;
- implementation sequence;
- risks/conflicts/questions.

**Do not start large-scale implementation until this analysis is complete.**

When implementing:

- work incrementally;
- preserve backward compatibility;
- use existing coding standards;
- avoid duplicate utilities/components;
- use parameterized SQL/data access;
- keep workflow rules server-side;
- use transactions;
- add validations;
- add meaningful error handling;
- do not invent requirements contradicting this document;
- do not silently expand Phase 1 into Phase 2;
- do not modify unrelated modules.

If repository reality conflicts with this specification:
- report the conflict;
- propose the smallest safe adaptation;
- do not silently change the business requirement.

---

# 55. Ready-to-Paste GitHub Copilot Startup Prompt

Copy and paste the following prompt into GitHub Copilot after placing this file under `/docs/`:

> Read `.github/copilot-instructions.md` first and follow all repository-wide instructions.
>
> Then thoroughly read `/docs/SMKC_Gunthewari_Phase1_Master_Development_Specification.md`. Treat that document as the authoritative functional and workflow specification for the Gunthewari Phase-1 module.
>
> This module must be developed inside the existing SMKC ERP. The existing repository is the authoritative reference for technology stack, architecture, coding conventions, UI/UX components, authentication, authorization, APIs, Oracle data-access patterns, file storage, reports and audit implementation.
>
> Before writing implementation code, inspect the repository thoroughly, especially the existing Town Planning functionality and Oracle `TP` schema conventions. Find reusable patterns and any similar workflow/case-management modules.
>
> First give me a structured implementation-readiness report containing:
> 1. repository/technology findings;
> 2. existing reusable components and modules;
> 3. proposed database changes;
> 4. proposed API/backend changes;
> 5. proposed frontend routes/components;
> 6. role and permission mapping;
> 7. workflow/status transition mapping;
> 8. document/file-storage approach;
> 9. reports/dashboard approach;
> 10. implementation sequence;
> 11. conflicts, risks or missing decisions.
>
> Do not change unrelated functionality. Do not redesign the existing ERP. Do not invent a separate architecture. Do not convert Phase-2 features into Phase 1.
>
> After the implementation-readiness report is reviewed, develop the module incrementally according to the specification and existing repository standards.

---

# 56. Final Development Principle

The Phase-1 Gunthewari module is not simply an online form and it is not merely a document-upload system.

It is an **electronic municipal case-management workflow** in which:

- the citizen submits the case;
- documents are systematically checked;
- Draftsman performs formal document/planning scrutiny;
- Engineer performs technical/site scrutiny;
- Town Planner performs senior verification;
- ADTP makes the approval/demand decision;
- citizen pays through the existing offline process;
- Clerk verifies payment;
- ADTP issues the final certificate;
- every action remains part of one permanent, auditable electronic case file.

**End of Phase-1 Master Specification**
