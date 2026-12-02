import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import {
  CONFIGURED_PROGRAMMES,
  DEFAULT_PROGRAMME_CODE,
  getConfiguredProgrammeByCode,
} from "../src/config/programme.config.ts";
import {
  computeCourseApplicationBreakdown,
  computeProgrammeDashboardMetrics,
  computeProgrammeMasterSummaries,
  filterAdminApplications,
  normalizeAdminSearchQuery,
  paginateAdminApplications,
  sortAdminApplications,
} from "../src/lib/admin/admin-portal-analytics.ts";
import { isDevelopmentFormPreviewEnabled } from "../src/lib/env/preview-guard.ts";
import { SYNTHETIC_TRACKING_RECORDS } from "../src/mocks/application-fixtures.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

const CATALOG_JSON = JSON.parse(
  fs.readFileSync(
    path.join(ROOT_DIR, "src/config/courses.generated.json"),
    "utf8"
  )
);
const EN_JSON = JSON.parse(
  fs.readFileSync(path.join(ROOT_DIR, "src/translations/en.json"), "utf8")
);
const MR_JSON = JSON.parse(
  fs.readFileSync(path.join(ROOT_DIR, "src/translations/mr.json"), "utf8")
);

function buildMockCourseViewModels() {
  return CATALOG_JSON.courses.map((course) => ({
    ...course,
    courseLabelMr: course.courseName,
    labelMrReviewStatus: "pending_review",
    durationMr: course.durationOriginal,
    durationEn: course.durationOriginal,
    educationStandard: "10th",
    educationCriterionMr: "",
    educationCriterionEn: "",
    educationEnReviewStatus: "pending_review",
    educationRequirementClassification: "required_aavashyak",
    educationMarathiKeyword: "आवश्यक",
    iconKey: "accounting",
    allCriteria: [],
    generalCriteria: [],
    specialNotes: [],
    higherQualificationPolicy: "pending_departmental_decision",
    documentRequirements: [],
  }));
}

function collectKeys(obj, prefix = "") {
  const keys = [];
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      keys.push(...collectKeys(v, full));
    } else {
      keys.push(full);
    }
  }
  return keys.sort();
}

describe("Phase 1.6 Admin Portal & Dashboard Architecture", () => {
  it("provides configured programme definitions derived without fake competition inflation", () => {
    assert.equal(CONFIGURED_PROGRAMMES.length, 1);
    assert.equal(DEFAULT_PROGRAMME_CODE, "SMKC-WCD-SKILL-2026");

    const found = getConfiguredProgrammeByCode(DEFAULT_PROGRAMME_CODE);
    assert.equal(found?.slug, "womens-skill-training");
    assert.equal(found?.type, "skill_training");
    assert.equal(found?.isActive, true);
    assert.equal(getConfiguredProgrammeByCode("NON_EXISTENT"), undefined);
  });

  it("derives exact dashboard KPIs from configured programmes, 19 Excel courses, and 4 synthetic applications", () => {
    const courses = buildMockCourseViewModels();
    const metrics = computeProgrammeDashboardMetrics(
      CONFIGURED_PROGRAMMES,
      courses,
      SYNTHETIC_TRACKING_RECORDS,
      DEFAULT_PROGRAMME_CODE
    );

    assert.equal(metrics.totalConfiguredProgrammes, 1);
    assert.equal(metrics.totalCoursesForProgramme, 19);
    assert.equal(metrics.totalListedCapacity, 1170);
    assert.equal(metrics.totalSyntheticApplications, 4);
    assert.equal(metrics.submittedCount, 1);
    assert.equal(metrics.underReviewCount, 1);
    assert.equal(metrics.acceptedCount, 1);
    assert.equal(metrics.rejectedCount, 1);
    assert.equal(metrics.pendingScrutinyCount, 2);
  });

  it("preserves Excel Sr. No. order, seat capacities, NOT_YET_OPEN status, and accurate course application counts", () => {
    const courses = buildMockCourseViewModels();
    const breakdown = computeCourseApplicationBreakdown(
      courses,
      SYNTHETIC_TRACKING_RECORDS,
      DEFAULT_PROGRAMME_CODE
    );

    assert.equal(breakdown.length, 19);
    assert.deepEqual(
      breakdown.map((row) => row.srNo),
      Array.from({ length: 19 }, (_, idx) => idx + 1)
    );

    const bySlug = new Map(breakdown.map((row) => [row.slug, row]));
    assert.equal(bySlug.get("tally-basic")?.receivedCount, 1);
    assert.equal(bySlug.get("tally-basic")?.submittedCount, 1);
    assert.equal(bySlug.get("tailoring")?.receivedCount, 1);
    assert.equal(bySlug.get("tailoring")?.underReviewCount, 1);
    assert.equal(bySlug.get("generative-ai")?.receivedCount, 1);
    assert.equal(bySlug.get("generative-ai")?.acceptedCount, 1);
    assert.equal(bySlug.get("driving")?.receivedCount, 1);
    assert.equal(bySlug.get("driving")?.rejectedCount, 1);

    const zeroCourses = breakdown.filter((row) => row.receivedCount === 0);
    assert.equal(zeroCourses.length, 15);

    for (const row of breakdown) {
      assert.equal(row.registrationStatus, "NOT_YET_OPEN");
      assert.equal(row.seatCapacity, row.applicationLimit);
    }

    const totalSeats = breakdown.reduce((sum, r) => sum + r.seatCapacity, 0);
    assert.equal(totalSeats, 1170);

    const summaries = computeProgrammeMasterSummaries(
      CONFIGURED_PROGRAMMES,
      courses,
      SYNTHETIC_TRACKING_RECORDS
    );
    assert.equal(summaries.length, 1);
    assert.equal(summaries[0]?.courseCount, 19);
    assert.equal(summaries[0]?.totalListedCapacity, 1170);
    assert.equal(summaries[0]?.syntheticApplicationCount, 4);
    assert.equal(summaries[0]?.registrationStatus, "NOT_YET_OPEN");
  });

  it("supports clean application filtering by search query, status, programme, course, and date", () => {
    assert.equal(normalizeAdminSearchQuery("  DEMO-SMKC   0001 "), "demo-smkc 0001");

    const byRef = filterAdminApplications(SYNTHETIC_TRACKING_RECORDS, {
      query: "demo-smkc-2026-000003",
      programmeCode: "all",
      courseSlug: "all",
      status: "ALL",
      appliedDateIso: "all",
    });
    assert.equal(byRef.length, 1);
    assert.equal(byRef[0]?.courseSlug, "generative-ai");

    const byCity = filterAdminApplications(SYNTHETIC_TRACKING_RECORDS, {
      query: "Miraj",
      programmeCode: "all",
      courseSlug: "all",
      status: "ALL",
      appliedDateIso: "all",
    });
    assert.equal(byCity.length, 1);
    assert.equal(byCity[0]?.applicationNumber, "DEMO-SMKC-2026-000002");

    const byStatus = filterAdminApplications(SYNTHETIC_TRACKING_RECORDS, {
      query: "",
      programmeCode: DEFAULT_PROGRAMME_CODE,
      courseSlug: "all",
      status: "REJECTED",
      appliedDateIso: "all",
    });
    assert.equal(byStatus.length, 1);
    assert.equal(byStatus[0]?.courseSlug, "driving");

    const byDate = filterAdminApplications(SYNTHETIC_TRACKING_RECORDS, {
      query: "",
      programmeCode: "all",
      courseSlug: "all",
      status: "ALL",
      appliedDateIso: "2026-12-01",
    });
    assert.equal(byDate.length, 1);
    assert.equal(byDate[0]?.courseSlug, "tally-basic");

    const empty = filterAdminApplications(SYNTHETIC_TRACKING_RECORDS, {
      query: "does-not-exist",
      programmeCode: "all",
      courseSlug: "all",
      status: "ALL",
      appliedDateIso: "all",
    });
    assert.equal(empty.length, 0);
  });

  it("sorts and paginates synthetic application records with boundary safety", () => {
    const sortedAscRef = sortAdminApplications(
      SYNTHETIC_TRACKING_RECORDS,
      "reference",
      "asc"
    );
    assert.deepEqual(
      sortedAscRef.map((r) => r.applicationNumber),
      [
        "DEMO-SMKC-2026-000001",
        "DEMO-SMKC-2026-000002",
        "DEMO-SMKC-2026-000003",
        "DEMO-SMKC-2026-000004",
      ]
    );

    const sortedDescDate = sortAdminApplications(
      SYNTHETIC_TRACKING_RECORDS,
      "date",
      "desc"
    );
    assert.equal(sortedDescDate[0]?.appliedDateIso, "2026-12-01");
    assert.equal(sortedDescDate[3]?.appliedDateIso, "2026-11-25");

    const page1 = paginateAdminApplications(sortedAscRef, 1, 2);
    assert.equal(page1.totalItems, 4);
    assert.equal(page1.totalPages, 2);
    assert.equal(page1.currentPage, 1);
    assert.equal(page1.items.length, 2);

    const clampedOut = paginateAdminApplications(sortedAscRef, 99, 2);
    assert.equal(clampedOut.currentPage, 2);
    assert.equal(clampedOut.items[1]?.applicationNumber, "DEMO-SMKC-2026-000004");

    const emptyPage = paginateAdminApplications([], 1, 10);
    assert.equal(emptyPage.totalItems, 0);
    assert.equal(emptyPage.totalPages, 1);
    assert.equal(emptyPage.items.length, 0);
  });

  it("maintains symmetric bilingual adminPortal translations across English and Marathi", () => {
    const enAdminKeys = collectKeys(EN_JSON.adminPortal, "adminPortal");
    const mrAdminKeys = collectKeys(MR_JSON.adminPortal, "adminPortal");
    assert.deepEqual(mrAdminKeys, enAdminKeys);

    // Ensure no ERP 8-char password/ID limit language was introduced
    const serialized = JSON.stringify({
      en: EN_JSON.adminPortal,
      mr: MR_JSON.adminPortal,
    });
    assert.equal(/8\s*alphanumeric|max\s*8/i.test(serialized), false);
  });

  it("enforces server-side development preview restrictions on all admin workspace routes and omits Phase 1.7 mutations", () => {
    assert.equal(
      isDevelopmentFormPreviewEnabled({ nodeEnv: "production" }),
      false
    );
    assert.equal(
      isDevelopmentFormPreviewEnabled({ nodeEnv: "development" }),
      true
    );

    const workspaceRoutes = [
      "src/app/(admin)/admin/(workspace)/layout.tsx",
      "src/app/(admin)/admin/(workspace)/dashboard/page.tsx",
      "src/app/(admin)/admin/(workspace)/programmes/page.tsx",
      "src/app/(admin)/admin/(workspace)/courses/page.tsx",
      "src/app/(admin)/admin/(workspace)/applications/page.tsx",
      "src/app/(admin)/admin/(workspace)/reports/page.tsx",
      "src/app/(admin)/admin/(workspace)/users/page.tsx",
      "src/app/(admin)/admin/(workspace)/settings/page.tsx",
    ];

    for (const relPath of workspaceRoutes) {
      const src = fs.readFileSync(path.join(ROOT_DIR, relPath), "utf8");
      assert.ok(
        src.includes("isDevelopmentFormPreviewEnabled"),
        `${relPath} must enforce server preview guard`
      );
      assert.ok(
        src.includes('dynamic = "force-dynamic"'),
        `${relPath} must opt out of static pre-rendering`
      );
    }

    const adminAppsComponent = fs.readFileSync(
      path.join(ROOT_DIR, "src/components/admin/AdminApplicationsView.tsx"),
      "utf8"
    );
    assert.equal(
      /Approve Application|Reject Application|Record Decision|oracle/i.test(
        adminAppsComponent
      ),
      false
    );
  });
});
