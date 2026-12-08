import "../tests/helpers/register-backend-loader.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT_DIR, "database", "oracle12c");

const { CONFIGURED_PROGRAMMES } = await import(
  "../src/config/programme.config.ts"
);
const { getAllCourseDetails } = await import(
  "../src/lib/courses/course-detail.ts"
);
const { SKILL_TRAINING_COURSES } = await import("../src/config/courses.ts");
const { PRODUCTION_DEFAULT_POLICY } = await import(
  "../src/config/backend-policy.config.ts"
);
const { PROPOSED_ROLE_PERMISSIONS } = await import(
  "../src/config/security-policy.config.ts"
);

function sqlStr(val) {
  if (val === null || val === undefined) return "NULL";
  return `'${String(val).replace(/'/g, "''")}'`;
}

function sqlNStr(val) {
  if (val === null || val === undefined) return "NULL";
  return `N'${String(val).replace(/'/g, "''")}'`;
}

// 10_master_seed.sql
const prog = CONFIGURED_PROGRAMMES[0];
const policyLines = Object.values(PRODUCTION_DEFAULT_POLICY.rules).map(
  (r) =>
    `INSERT INTO EP_SYSTEM_POLICIES (POLICY_KEY, PENDING_DECISION_ID, CLASSIFICATION, POLICY_VALUE, IS_ENFORCED, DESCRIPTION_EN)\nVALUES (${sqlStr(r.key)}, ${sqlStr(r.pendingDecisionId)}, ${sqlStr(r.classification)}, ${sqlStr(typeof r.value === "string" ? r.value : JSON.stringify(r.value))}, 0, ${sqlNStr(r.note)});`
);

fs.writeFileSync(
  path.join(OUT_DIR, "10_master_seed.sql"),
  `-- 10_master_seed.sql\n-- Department, Initial Programme (Registration Closed), and Pending Policy Registry\n\nINSERT INTO EP_DEPARTMENTS (DEPARTMENT_CODE, NAME_MR, NAME_EN, IS_ACTIVE)\nVALUES ('WCD', ${sqlNStr(prog.departmentMr)}, ${sqlNStr(prog.departmentEn)}, 1);\n\nINSERT INTO EP_PROGRAMMES (PROGRAMME_CODE, DEPARTMENT_CODE, SLUG, PROGRAMME_TYPE, NAME_MR, NAME_EN, REGISTRATION_OPEN, REGISTRATION_STATUS, IS_ACTIVE)\nVALUES (${sqlStr(prog.programmeCode)}, 'WCD', ${sqlStr(prog.slug)}, ${sqlStr(prog.type)}, ${sqlNStr(prog.nameMr)}, ${sqlNStr(prog.nameEn)}, 0, 'NOT_YET_OPEN', 1);\n\n${policyLines.join("\n\n")}\n\nCOMMIT;\n`,
  "utf8"
);

// 11_course_seed.sql, 12_eligibility_seed.sql, 13_document_requirement_seed.sql
const details = getAllCourseDetails();
const rawBySlug = new Map(SKILL_TRAINING_COURSES.map((c) => [c.slug, c]));

const courseStmts = [];
const criteriaStmts = [];
const docReqStmts = [];

for (const d of details) {
  const raw = rawBySlug.get(d.slug);
  if (!raw) throw new Error(`Missing raw course for ${d.slug}`);

  courseStmts.push(
    `INSERT INTO EP_COURSES (COURSE_ID, COURSE_CODE, PROGRAMME_CODE, SR_NO, SLUG, COURSE_NAME, COURSE_LABEL_MR, LABEL_MR_STATUS, DURATION_ORIGINAL, DURATION_DAYS, DURATION_MR, DURATION_EN, LISTED_SEAT_CAPACITY, IS_ACTIVE)\nVALUES (${d.srNo}, ${sqlStr(d.courseCode)}, ${sqlStr(d.programmeCode)}, ${d.srNo}, ${sqlStr(d.slug)}, ${sqlNStr(d.courseName)}, ${sqlNStr(d.courseLabelMr)}, ${sqlStr(d.labelMrReviewStatus)}, ${sqlNStr(d.durationOriginal)}, ${d.durationDays}, ${sqlNStr(d.durationMr)}, ${sqlNStr(d.durationEn)}, ${d.seatCapacity}, 1);`
  );

  courseStmts.push(
    `INSERT INTO EP_COURSE_CAPACITY (COURSE_ID, PROGRAMME_CODE, LISTED_SEAT_CAPACITY, APPROVED_APPLICATION_LIMIT, LIMIT_APPROVAL_STATUS, RECEIVED_COUNT, ACCEPTED_COUNT, REJECTED_COUNT, PENDING_SCRUTINY_COUNT, IS_PERMANENTLY_CLOSED)\nVALUES (${d.srNo}, ${sqlStr(d.programmeCode)}, ${d.seatCapacity}, ${d.applicationLimit}, 'pending_departmental_decision', 0, 0, 0, 0, 0);`
  );

  for (const crit of d.allCriteria) {
    const criterionId = `${d.courseCode}-crit-${crit.order}`;
    criteriaStmts.push(
      `INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)\nVALUES (${sqlStr(criterionId)}, ${d.srNo}, ${crit.order}, ${sqlStr(crit.entryType)}, ${sqlStr(crit.requirementClassification)}, ${sqlNStr(crit.marathiKeyword)}, ${sqlNStr(crit.rawLineMr)}, ${sqlNStr(crit.textMr)}, ${sqlNStr(crit.textEn)}, ${sqlStr(crit.englishReviewStatus)});`
    );
  }

  d.documentRequirements.forEach((doc, idx) => {
    const docReqId = `${d.courseCode}-doc-${doc.id}`;
    docReqStmts.push(
      `INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)\nVALUES (${sqlStr(docReqId)}, ${d.srNo}, ${sqlStr(doc.id)}, ${sqlStr(doc.category)}, ${sqlStr(doc.status)}, ${sqlNStr(doc.titleMr)}, ${sqlNStr(doc.titleEn)}, ${sqlNStr(doc.descriptionMr)}, ${sqlNStr(doc.descriptionEn)}, ${idx + 1});`
    );
  });
}

fs.writeFileSync(
  path.join(OUT_DIR, "11_course_seed.sql"),
  `-- 11_course_seed.sql\n-- Verified 19 Excel Courses (1,170 Listed Seats) and Initial Zeroed Course Capacity Rows\n\n${courseStmts.join("\n\n")}\n\nCOMMIT;\n`,
  "utf8"
);

fs.writeFileSync(
  path.join(OUT_DIR, "12_eligibility_seed.sql"),
  `-- 12_eligibility_seed.sql\n-- Verified 96 Original Marathi Eligibility Criteria & Notes (आवश्यक / अपेक्षित / Driving Legal Note Preserved)\n\n${criteriaStmts.join("\n\n")}\n\nCOMMIT;\n`,
  "utf8"
);

fs.writeFileSync(
  path.join(OUT_DIR, "13_document_requirement_seed.sql"),
  `-- 13_document_requirement_seed.sql\n-- Preliminary Per-Course Document Requirements (Subject to Departmental Sign-Off)\n\n${docReqStmts.join("\n\n")}\n\nCOMMIT;\n`,
  "utf8"
);

// 14_rbac_seed.sql
const roleNames = {
  SUPER_ADMIN: ["Super Administrator (Proposed)", "सुपर प्रशासक (प्रस्तावित)"],
  IT_ADMIN: ["IT Administrator (Proposed)", "आयटी प्रशासक (प्रस्तावित)"],
  DEPARTMENT_ADMIN: ["Department Administrator (Proposed)", "विभाग प्रशासक (प्रस्तावित)"],
  PROGRAMME_ADMIN: ["Programme Administrator (Proposed)", "कार्यक्रम प्रशासक (प्रस्तावित)"],
  SCRUTINY_OFFICER: ["Scrutiny Officer (Proposed)", "पडताळणी अधिकारी (प्रस्तावित)"],
  APPROVING_AUTHORITY: ["Approving Authority (Proposed)", "मंजुरी अधिकारी (प्रस्तावित)"],
  REPORT_VIEWER: ["Report Viewer (Proposed)", "अहवाल दर्शक (प्रस्तावित)"],
  AUDITOR: ["Auditor (Proposed)", "लेखापरीक्षक (प्रस्तावित)"],
};

const allPerms = new Set();
for (const perms of Object.values(PROPOSED_ROLE_PERMISSIONS)) {
  for (const p of perms) allPerms.add(p);
}

const roleStmts = Object.entries(roleNames).map(
  ([code, [en, mr]]) =>
    `INSERT INTO EP_ROLES (ROLE_CODE, ROLE_NAME_EN, ROLE_NAME_MR, APPROVAL_STATUS, IS_ACTIVE)\nVALUES (${sqlStr(code)}, ${sqlNStr(en)}, ${sqlNStr(mr)}, 'proposed_non_approved', 1);`
);

const permStmts = [...allPerms].map(
  (p) =>
    `INSERT INTO EP_PERMISSIONS (PERMISSION_CODE, DESCRIPTION_EN)\nVALUES (${sqlStr(p)}, ${sqlNStr(`Proposed granular permission: ${p}`)});`
);

const rpStmts = [];
for (const [roleCode, perms] of Object.entries(PROPOSED_ROLE_PERMISSIONS)) {
  for (const perm of perms) {
    rpStmts.push(
      `INSERT INTO EP_ROLE_PERMISSIONS (ROLE_CODE, PERMISSION_CODE) VALUES (${sqlStr(roleCode)}, ${sqlStr(perm)});`
    );
  }
}

fs.writeFileSync(
  path.join(OUT_DIR, "14_rbac_seed.sql"),
  `-- 14_rbac_seed.sql\n-- Proposed (Non-Approved) RBAC Roles and Granular Permissions\n-- Zero municipal or synthetic officer accounts are seeded here.\n\n${roleStmts.join("\n\n")}\n\n${permStmts.join("\n")}\n\n${rpStmts.join("\n")}\n\nCOMMIT;\n`,
  "utf8"
);

// 15_verification.sql
fs.writeFileSync(
  path.join(OUT_DIR, "15_verification.sql"),
  `-- 15_verification.sql\n-- Read-Only Post-Install Verification Queries (Expected: 19 courses, 1170 seats, 96 criteria, 14 आवश्यक, 11 अपेक्षित, 1 note, 0 applications)\n\nSELECT COUNT(*) AS TOTAL_COURSES, SUM(LISTED_SEAT_CAPACITY) AS TOTAL_LISTED_SEATS FROM EP_COURSES;\n\nSELECT COUNT(*) AS TOTAL_CRITERIA_AND_NOTES,\n       SUM(CASE WHEN ENTRY_TYPE = 'note' THEN 1 ELSE 0 END) AS NOTES_COUNT,\n       SUM(CASE WHEN REQUIREMENT_CLASS = 'required_aavashyak' THEN 1 ELSE 0 END) AS AAVASHYAK_COUNT,\n       SUM(CASE WHEN REQUIREMENT_CLASS = 'expected_apekshit' THEN 1 ELSE 0 END) AS APEKSHIT_COUNT\nFROM EP_COURSE_CRITERIA;\n\nSELECT COUNT(*) AS TOTAL_ROLES FROM EP_ROLES;\nSELECT COUNT(*) AS TOTAL_PERMISSIONS FROM EP_PERMISSIONS;\nSELECT COUNT(*) AS TOTAL_APPLICATIONS FROM EP_APPLICATIONS;\n`,
  "utf8"
);

// install_all.sql
fs.writeFileSync(
  path.join(OUT_DIR, "install_all.sql"),
  `-- install_all.sql\n-- Non-destructive master installer for Oracle 12c (SQL*Plus / SQLcl)\nSET DEFINE OFF\nWHENEVER SQLERROR EXIT SQL.SQLCODE\n\n@@01_schema_version.sql\n@@02_master_tables.sql\n@@03_application_tables.sql\n@@04_scrutiny_tables.sql\n@@05_security_tables.sql\n@@06_audit_tables.sql\n@@07_sequences.sql\n@@08_constraints_indexes.sql\n@@09_views.sql\n@@10_master_seed.sql\n@@11_course_seed.sql\n@@12_eligibility_seed.sql\n@@13_document_requirement_seed.sql\n@@14_rbac_seed.sql\n@@15_verification.sql\n`,
  "utf8"
);

console.log(
  `Generated Oracle 12c seed scripts: ${details.length} courses, ${criteriaStmts.length} criteria/notes, ${docReqStmts.length} doc requirements, ${roleStmts.length} roles, ${permStmts.length} permissions.`
);
