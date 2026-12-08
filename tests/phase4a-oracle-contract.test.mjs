import "./helpers/register-backend-loader.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

const { getOraclePlaceholderStatus } = await import(
  "../src/lib/db/oracle.placeholder.ts"
);

describe("Phase 4A Architecture Realignment, Oracle 12c Package & /api/v1 Contract", () => {
  it("keeps Next.js portal free of node-oracledb and direct Oracle credentials", () => {
    const pkg = JSON.parse(
      fs.readFileSync(path.join(ROOT_DIR, "package.json"), "utf8")
    );
    assert.equal(Boolean(pkg.dependencies?.oracledb), false);
    assert.equal(Boolean(pkg.dependencies?.["node-oracledb"]), false);

    const envExample = fs.readFileSync(
      path.join(ROOT_DIR, ".env.example"),
      "utf8"
    );
    assert.match(envExample, /EXTERNAL_API_BASE_URL=/);
    assert.equal(/ORACLE_PASSWORD=/.test(envExample), false);

    const oracleStatus = getOraclePlaceholderStatus();
    assert.equal(oracleStatus.connected, false);
    assert.equal(oracleStatus.configured, false);
  });

  it("includes all ordered non-destructive Oracle 12c SQL package files", () => {
    const sqlDir = path.join(ROOT_DIR, "database", "oracle12c");
    const expectedFiles = [
      "00_README.md",
      "01_schema_version.sql",
      "02_master_tables.sql",
      "03_application_tables.sql",
      "04_scrutiny_tables.sql",
      "05_security_tables.sql",
      "06_audit_tables.sql",
      "07_sequences.sql",
      "08_constraints_indexes.sql",
      "09_views.sql",
      "10_master_seed.sql",
      "11_course_seed.sql",
      "12_eligibility_seed.sql",
      "13_document_requirement_seed.sql",
      "14_rbac_seed.sql",
      "15_verification.sql",
      "install_all.sql",
    ];

    for (const file of expectedFiles) {
      const fullPath = path.join(sqlDir, file);
      assert.equal(fs.existsSync(fullPath), true, `Missing ${file}`);
      if (file.endsWith(".sql")) {
        const sql = fs.readFileSync(fullPath, "utf8");
        assert.equal(/\bDROP\s+TABLE\b/i.test(sql), false, `Unexpected DROP in ${file}`);
        assert.equal(/\bTRUNCATE\s+TABLE\b/i.test(sql), false, `Unexpected TRUNCATE in ${file}`);
      }
    }
  });

  it("preserves 19 courses, 1,170 seats, 96 criteria/notes, and proposed RBAC in Oracle 12c seeds", () => {
    const sqlDir = path.join(ROOT_DIR, "database", "oracle12c");
    const masterSeed = fs.readFileSync(path.join(sqlDir, "10_master_seed.sql"), "utf8");
    assert.match(masterSeed, /'SMKC-WCD-SKILL-2026'/);
    assert.match(masterSeed, /'NOT_YET_OPEN'/);

    const courseSeed = fs.readFileSync(path.join(sqlDir, "11_course_seed.sql"), "utf8");
    const courseInserts = courseSeed.match(/INSERT INTO EP_COURSES\b/g) ?? [];
    const capInserts = courseSeed.match(/INSERT INTO EP_COURSE_CAPACITY\b/g) ?? [];
    assert.equal(courseInserts.length, 19);
    assert.equal(capInserts.length, 19);

    const criteriaSeed = fs.readFileSync(path.join(sqlDir, "12_eligibility_seed.sql"), "utf8");
    const critInserts = criteriaSeed.match(/INSERT INTO EP_COURSE_CRITERIA\b/g) ?? [];
    assert.equal(critInserts.length, 96);
    assert.equal((criteriaSeed.match(/'required_aavashyak'/g) ?? []).length, 14);
    assert.equal((criteriaSeed.match(/'expected_apekshit'/g) ?? []).length, 11);
    assert.equal((criteriaSeed.match(/'note'/g) ?? []).length, 1);

    const rbacSeed = fs.readFileSync(path.join(sqlDir, "14_rbac_seed.sql"), "utf8");
    assert.equal((rbacSeed.match(/INSERT INTO EP_ROLES\b/g) ?? []).length, 8);
    assert.equal((rbacSeed.match(/INSERT INTO EP_PERMISSIONS\b/g) ?? []).length, 19);
    assert.equal(/INSERT INTO EP_ADMIN_USERS\b/.test(rbacSeed), false);
  });

  it("documents all required /api/v1 endpoints in the External API contract", () => {
    const contractDoc = fs.readFileSync(
      path.join(ROOT_DIR, "docs", "16-external-api-v1-contract.md"),
      "utf8"
    );
    const requiredEndpoints = [
      "/api/v1/programmes",
      "/api/v1/programmes/{programmeCode}",
      "/api/v1/programmes/{programmeCode}/courses",
      "/api/v1/courses/{slug}",
      "/api/v1/courses/{slug}/availability",
      "/api/v1/applications",
      "/api/v1/applications/{reference}/acknowledgement",
      "/api/v1/applications/track",
      "/api/v1/auth/login",
      "/api/v1/auth/logout",
      "/api/v1/auth/session",
      "/api/v1/admin/dashboard",
      "/api/v1/admin/applications",
      "/api/v1/admin/applications/{reference}",
      "/api/v1/admin/applications/{reference}/start-scrutiny",
      "/api/v1/admin/applications/{reference}/eligibility/{criterion}",
      "/api/v1/admin/applications/{reference}/documents/{document}",
      "/api/v1/admin/applications/{reference}/accept",
      "/api/v1/admin/applications/{reference}/reject",
      "/api/v1/admin/reports/programme",
      "/api/v1/admin/reports/courses",
    ];
    for (const ep of requiredEndpoints) {
      assert.equal(contractDoc.includes(ep), true, `Missing endpoint ${ep}`);
    }
  });
});
