import { PRODUCTION_DEFAULT_POLICY } from "@/config/backend-policy.config";
import { DEFAULT_PROGRAMME_CODE } from "@/config/programme.config";
import { apiError, apiSuccess } from "@/lib/backend/api-response";
import { createBackendContainer } from "@/modules/backend-container";
import { createInMemoryBackendRepositories } from "@/repositories/in-memory/in-memory-store";

export async function GET() {
  try {
    const container = createBackendContainer(
      createInMemoryBackendRepositories(),
      PRODUCTION_DEFAULT_POLICY
    );
    const courses = await container.courses.listCoursesByProgramme(
      DEFAULT_PROGRAMME_CODE
    );
    return apiSuccess({
      programmeCode: DEFAULT_PROGRAMME_CODE,
      registrationStatus: "NOT_YET_OPEN",
      courses: courses.map((c) => ({
        srNo: c.srNo,
        courseCode: c.courseCode,
        programmeCode: c.programmeCode,
        slug: c.slug,
        courseName: c.courseName,
        durationOriginal: c.durationOriginal,
        durationDays: c.durationDays,
        seatCapacity: c.seatCapacity,
        criteriaCount: c.allCriteria.length,
      })),
    });
  } catch (error) {
    return apiError(error);
  }
}
